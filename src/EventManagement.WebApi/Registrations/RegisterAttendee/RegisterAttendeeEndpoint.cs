namespace EventManagement.WebApi.Registrations.RegisterAttendee;

using EventManagement.WebApi.Data;
using EventManagement.WebApi.Validation;
using Microsoft.AspNetCore.Http.HttpResults;

internal static class RegisterAttendeeEndpoint
{
	public static void Map(RouteGroupBuilder registrations)
	{
		registrations.MapPost("/", Handle)
			.WithValidator<RegisterAttendeeRequest>();
	}

	/// <summary>Registers someone for an event.</summary>
	/// <remarks>Refused when the event has started or is full, or when that email is already registered for it.</remarks>
	/// <response code="201">The new registration.</response>
	/// <response code="400">What to correct, listed by field. A problem with the event itself is listed under eventId.</response>
	/// <response code="404">There is no event with this id.</response>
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
