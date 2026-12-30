using System.Net;
using System.Text.Json;
using DevMesh.Application.Common;
using DevMesh.Domain.Exceptions;

namespace DevMesh.API.Middleware;

public sealed class GlobalExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionMiddleware> _logger;

    public GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (AppException ex)
        {
            await WriteErrorAsync(context, ex.StatusCode, ex.Message, ex.Errors);
        }
        catch (DomainException ex)
        {
            await WriteErrorAsync(context, (int)HttpStatusCode.BadRequest, ex.Message, new[] { ex.Code });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled exception while processing {Method} {Path}", context.Request.Method, context.Request.Path);
            await WriteErrorAsync(context, (int)HttpStatusCode.InternalServerError, "An unexpected server error occurred.", Array.Empty<string>());
        }
    }

    private static async Task WriteErrorAsync(HttpContext context, int statusCode, string message, IReadOnlyList<string> errors)
    {
        context.Response.StatusCode = statusCode;
        context.Response.ContentType = "application/json";
        var payload = ApiResponse<object>.Fail(message, errors);
        await context.Response.WriteAsync(JsonSerializer.Serialize(payload, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        }));
    }
}
