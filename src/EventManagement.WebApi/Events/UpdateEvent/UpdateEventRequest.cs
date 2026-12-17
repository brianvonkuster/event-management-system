namespace EventManagement.WebApi.Events.UpdateEvent;

/// <summary>The id from the route with the JSON body, so that the validator can compare the body with the event.</summary>
internal sealed record UpdateEventRequest(Guid EventId, UpdateEventBody Body);
