namespace EventManagement.WebApi.Registrations.RegisterAttendee;

/// <summary>The id from the route with the JSON body, so that the validator can check the event.</summary>
/// <param name="EventId">The event's id.</param>
/// <param name="Body">The person to register.</param>
internal sealed record RegisterAttendeeRequest(Guid EventId, RegisterAttendeeBody Body);
