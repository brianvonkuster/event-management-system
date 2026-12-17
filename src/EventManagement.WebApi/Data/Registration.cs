namespace EventManagement.WebApi.Data;

internal sealed record Registration(Guid Id, string Name, string Email, DateTimeOffset RegisteredAt);
