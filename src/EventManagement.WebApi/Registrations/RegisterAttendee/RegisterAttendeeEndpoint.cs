namespace EventManagement.WebApi.Registrations.RegisterAttendee;

using EventManagement.WebApi.Data;
using EventManagement.WebApi.Validation;
using Microsoft.AspNetCore.Http.HttpResults;

internal static class RegisterAttendeeEndpoint
{
	public static void Map(RouteGroupBuilder registrations)
	{
		registrations.MapPost("/", Handle)
			.WithSummary("Registers someone for an event.")
			.WithDescription("A 400 names the email if that person is already registered, or eventId if the event has started or is full.")
			.WithValidator<RegisterAttendeeRequest>();
	}

	private static Results<Created<RegistrationResponse>, NotFound> Handle(
		[AsParameters] RegisterAttendeeRequest request,
		EventStore store,
		TimeProvider timeProvider)
	{
		if (!store.Events.TryGetValue(request.EventId, out var storedEvent))
		{
			return TypedResults.NotFound();
		}

		var email = request.Body.Email.Trim();
		var newRegistration = new Registration(Guid.NewGuid(), request.Body.Name.Trim(), email, timeProvider.GetUtcNow());
		storedEvent.RegistrationsByEmail.Add(email, newRegistration);

		return TypedResults.Created(
			$"/api/events/{request.EventId}/registrations/{newRegistration.Id}",
			RegistrationResponse.From(newRegistration));
	}
}
