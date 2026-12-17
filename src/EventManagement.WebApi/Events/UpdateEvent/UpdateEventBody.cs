namespace EventManagement.WebApi.Events.UpdateEvent;

internal sealed record UpdateEventBody(string Title, string? Description, DateTimeOffset StartsAt, int MaxCapacity);
