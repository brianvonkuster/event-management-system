namespace EventManagement.WebApi.Events.UpdateEvent;

/// <summary>The id from the route with the JSON body, so that the validator can compare the body with the event.</summary>
/// <param name="EventId">The event's id.</param>
/// <param name="Body">The event's new details.</param>
internal sealed record UpdateEventRequest(Guid EventId, UpdateEventBody Body);
