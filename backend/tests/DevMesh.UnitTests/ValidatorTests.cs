using DevMesh.Application.DTOs;
using DevMesh.Application.Validators;
using Xunit;

namespace DevMesh.UnitTests;

public sealed class ValidatorTests
{
    [Fact]
    public void RegisterValidator_RejectsWeakPassword()
    {
        var validator = new RegisterRequestValidator();
        var result = validator.Validate(new RegisterRequest("Ada Lovelace", "ada@example.com", "weakpass"));
        Assert.False(result.IsValid);
    }

    [Fact]
    public void CreateProjectValidator_AcceptsValidInput()
    {
        var validator = new CreateProjectRequestValidator();
        var result = validator.Validate(new CreateProjectRequest("Stripe Webhook Router", "Routes billing events."));
        Assert.True(result.IsValid);
    }

    [Fact]
    public void CreateProjectValidator_RejectsTooShortName()
    {
        var validator = new CreateProjectRequestValidator();
        var result = validator.Validate(new CreateProjectRequest("A", null));
        Assert.False(result.IsValid);
    }
}
