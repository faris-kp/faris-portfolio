using System.ComponentModel.DataAnnotations;
using System.Net.Http.Json;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using MimeKit;

namespace Portfolio.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ContactController : ControllerBase
{
    private const int MaxEmailsPerDay = 5;
    private static readonly object DailyLock = new();
    private static DateOnly _currentDayUtc = DateOnly.FromDateTime(DateTime.UtcNow);
    private static int _emailsSentToday;

    private readonly IConfiguration _config;
    private readonly IHttpClientFactory _httpClientFactory;
    private readonly ILogger<ContactController> _logger;

    public ContactController(
        IConfiguration config,
        IHttpClientFactory httpClientFactory,
        ILogger<ContactController> logger)
    {
        _config = config;
        _httpClientFactory = httpClientFactory;
        _logger = logger;
    }

    private static bool TryReserveDailySlot()
    {
        lock (DailyLock)
        {
            var today = DateOnly.FromDateTime(DateTime.UtcNow);
            if (today != _currentDayUtc)
            {
                _currentDayUtc = today;
                _emailsSentToday = 0;
            }

            if (_emailsSentToday >= MaxEmailsPerDay)
            {
                return false;
            }

            _emailsSentToday++;
            return true;
        }
    }

    private static void ReleaseDailySlot()
    {
        lock (DailyLock)
        {
            if (_emailsSentToday > 0)
            {
                _emailsSentToday--;
            }
        }
    }

    [HttpPost]
    [EnableRateLimiting("contact")]
    public async Task<IActionResult> SendMessage([FromBody] ContactRequest request)
    {
        if (!string.IsNullOrWhiteSpace(request.HpCheck))
        {
            return Ok(new { success = true, message = "Message received!" });
        }

        if (!TryReserveDailySlot())
        {
            return StatusCode(StatusCodes.Status429TooManyRequests, new
            {
                success = false,
                message = "Daily enquiry limit reached (5 per day). Please reach out via email or WhatsApp."
            });
        }

        // Strip CR/LF to prevent header injection
        var safeName = request.Name.Replace("\r", string.Empty).Replace("\n", string.Empty).Trim();
        var safeEmail = request.Email.Replace("\r", string.Empty).Replace("\n", string.Empty).Trim();
        var safeMessage = request.Message.Trim();
        var toEmail = (_config["Email:ToEmail"] ?? _config["Email:Username"] ?? "fariskp46820@gmail.com").Trim();

        // 1. Preferred for cloud hosting (Render blocks outbound SMTP ports): Brevo HTTPS API
        var brevoApiKey = _config["Email:BrevoApiKey"]?.Trim();
        if (!string.IsNullOrWhiteSpace(brevoApiKey))
        {
            var result = await SendViaBrevoAsync(brevoApiKey, toEmail, safeName, safeEmail, safeMessage);
            if (result is ObjectResult obj && obj.StatusCode >= 400)
            {
                ReleaseDailySlot();
            }
            return result;
        }

        // 2. Local fallback: Gmail SMTP via MailKit
        var smtpHost = _config["Email:SmtpHost"] ?? "smtp.gmail.com";
        var smtpPort = int.TryParse(_config["Email:SmtpPort"], out var port) ? port : 587;
        var username = _config["Email:Username"]?.Trim();
        var cleanPassword = (_config["Email:Password"] ?? string.Empty).Replace(" ", string.Empty).Trim();

        if (string.IsNullOrWhiteSpace(username) || string.IsNullOrWhiteSpace(cleanPassword))
        {
            ReleaseDailySlot();
            _logger.LogInformation("Contact form (email not configured): {Name} <{Email}>", safeName, safeEmail);
            return Ok(new
            {
                success = true,
                message = "Message received by API (configure Email:BrevoApiKey or Email:Password)."
            });
        }

        try
        {
            var message = new MimeMessage();
            message.From.Add(new MailboxAddress("Portfolio Contact", username));
            message.To.Add(new MailboxAddress("Faris KP", toEmail));
            message.ReplyTo.Add(new MailboxAddress(safeName, safeEmail));
            message.Subject = $"Portfolio Inquiry from {safeName}";
            message.Body = new TextPart("plain")
            {
                Text = $"Name: {safeName}\nEmail: {safeEmail}\n\nMessage:\n{safeMessage}"
            };

            using var client = new SmtpClient { Timeout = 10000 };
            var socketOption = smtpPort == 465 ? SecureSocketOptions.SslOnConnect : SecureSocketOptions.StartTls;
            await client.ConnectAsync(smtpHost, smtpPort, socketOption);
            await client.AuthenticateAsync(username, cleanPassword);
            await client.SendAsync(message);
            await client.DisconnectAsync(true);

            _logger.LogInformation("Portfolio email sent via MailKit from {Email}", safeEmail);
            return Ok(new { success = true, message = "Message sent! I will get back to you soon." });
        }
        catch (Exception ex)
        {
            ReleaseDailySlot();
            _logger.LogError(ex, "Failed to send contact email via SMTP");
            return StatusCode(StatusCodes.Status500InternalServerError, new
            {
                success = false,
                message = "Unable to send email right now. Please try again later."
            });
        }
    }

    private async Task<IActionResult> SendViaBrevoAsync(
        string apiKey,
        string toEmail,
        string safeName,
        string safeEmail,
        string safeMessage)
    {
        try
        {
            var client = _httpClientFactory.CreateClient();
            client.Timeout = TimeSpan.FromSeconds(10);

            using var httpRequest = new HttpRequestMessage(HttpMethod.Post, "https://api.brevo.com/v3/smtp/email");
            httpRequest.Headers.Add("api-key", apiKey);
            httpRequest.Content = JsonContent.Create(new
            {
                sender = new { name = "Portfolio Contact", email = toEmail },
                to = new[] { new { email = toEmail, name = "Faris KP" } },
                replyTo = new { email = safeEmail, name = safeName },
                subject = $"Portfolio Inquiry from {safeName}",
                textContent = $"Name: {safeName}\nEmail: {safeEmail}\n\nMessage:\n{safeMessage}"
            });

            using var response = await client.SendAsync(httpRequest);
            if (!response.IsSuccessStatusCode)
            {
                var body = await response.Content.ReadAsStringAsync();
                _logger.LogError("Brevo API failed ({Status}): {Body}", response.StatusCode, body);
                return StatusCode(StatusCodes.Status500InternalServerError, new
                {
                    success = false,
                    message = "Unable to send email right now. Please try again later."
                });
            }

            _logger.LogInformation("Portfolio email sent via Brevo from {Email}", safeEmail);
            return Ok(new { success = true, message = "Message sent! I will get back to you soon." });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send contact email via Brevo");
            return StatusCode(StatusCodes.Status500InternalServerError, new
            {
                success = false,
                message = "Unable to send email right now. Please try again later."
            });
        }
    }
}

public record ContactRequest(
    [Required, StringLength(100)] string Name,
    [Required, EmailAddress, StringLength(150)] string Email,
    [Required, StringLength(2000)] string Message,
    string? HpCheck = null
);
