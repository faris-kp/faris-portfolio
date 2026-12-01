using System.ComponentModel.DataAnnotations;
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
    private readonly IConfiguration _config;
    private readonly ILogger<ContactController> _logger;

    public ContactController(IConfiguration config, ILogger<ContactController> logger)
    {
        _config = config;
        _logger = logger;
    }

    [HttpPost]
    [EnableRateLimiting("contact")]
    public async Task<IActionResult> SendMessage([FromBody] ContactRequest request)
    {
        // Honeypot check: bots often fill hidden fields; return 200 silently without sending mail.
        if (!string.IsNullOrWhiteSpace(request.HpCheck))
        {
            return Ok(new { success = true, message = "Message received!" });
        }

        var smtpHost = _config["Email:SmtpHost"] ?? "smtp.gmail.com";
        var smtpPort = int.TryParse(_config["Email:SmtpPort"], out var port) ? port : 587;
        var username = _config["Email:Username"]?.Trim();
        var cleanPassword = (_config["Email:Password"] ?? string.Empty).Replace(" ", string.Empty).Trim();
        var toEmail = (_config["Email:ToEmail"] ?? username)?.Trim();

        // Strip CR/LF to prevent SMTP header injection
        var safeName = request.Name.Replace("\r", string.Empty).Replace("\n", string.Empty).Trim();
        var safeEmail = request.Email.Replace("\r", string.Empty).Replace("\n", string.Empty).Trim();

        if (string.IsNullOrWhiteSpace(username) || string.IsNullOrWhiteSpace(cleanPassword) || string.IsNullOrWhiteSpace(toEmail))
        {
            _logger.LogInformation("Contact form (email not configured): {Name} <{Email}>", safeName, safeEmail);
            return Ok(new
            {
                success = true,
                message = "Message received by API (configure Email:Username & Email:Password in user-secrets to send real Gmail)."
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
                Text = $"Name: {safeName}\nEmail: {safeEmail}\n\nMessage:\n{request.Message.Trim()}"
            };

            using var client = new SmtpClient { Timeout = 10000 };
            var socketOption = smtpPort == 465 ? SecureSocketOptions.SslOnConnect : SecureSocketOptions.StartTls;
            await client.ConnectAsync(smtpHost, smtpPort, socketOption);
            await client.AuthenticateAsync(username, cleanPassword);
            await client.SendAsync(message);
            await client.DisconnectAsync(true);

            _logger.LogInformation("Portfolio email sent via MailKit from {Email}", safeEmail);

            return Ok(new
            {
                success = true,
                message = "Message sent! I will get back to you soon."
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Failed to send contact email");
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
