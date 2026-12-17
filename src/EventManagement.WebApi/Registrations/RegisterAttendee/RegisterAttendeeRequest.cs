namespace EventManagement.WebApi.Registrations.RegisterAttendee;

/// <summary>The id from the route with the JSON body, so that the validator can check the event.</summary>
internal sealed record RegisterAttendeeRequest(Guid EventId, RegisterAttendeeBody Body);
