using DevMesh.Application.Interfaces;
using DevMesh.Application.Services;
using DevMesh.Application.Validators;
using FluentValidation;
using Microsoft.Extensions.DependencyInjection;

namespace DevMesh.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddValidatorsFromAssemblyContaining<RegisterRequestValidator>();
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IProjectService, ProjectService>();
        return services;
    }
}
