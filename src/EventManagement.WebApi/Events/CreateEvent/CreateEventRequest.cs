namespace EventManagement.WebApi.Events.CreateEvent;

internal sealed record CreateEventRequest(string Title, string? Description, DateTimeOffset StartsAt, int MaxCapacity);
