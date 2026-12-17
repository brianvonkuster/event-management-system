namespace EventManagement.WebApi.Events.CreateEvent;

using EventManagement.WebApi.Data;
using EventManagement.WebApi.Validation;
using Microsoft.AspNetCore.Http.HttpResults;

internal static class CreateEventEndpoint
{
	public static void Map(RouteGroupBuilder events)
	{
		events.MapPost("/", Handle)
			.WithValidator<CreateEventRequest>();
	}

	/// <summary>Creates an event.</summary>
	/// <response code="201">The new event, with its address in the Location header.</response>
	/// <response code="400">What to correct, listed by field.</response>
	private static Created<EventResponse> Handle(CreateEventRequest request, EventStore store)
	{
		var newEvent = new Event
		{
			Title = request.Title.Trim(),
			Description = request.Description?.Trim() ?? string.Empty,
			StartsAt = request.StartsAt.ToUniversalTime(),
			MaxCapacity = request.MaxCapacity,
		};

		store.Events.Add(newEvent.Id, newEvent);

		return TypedResults.Created($"/api/events/{newEvent.Id}", EventResponse.From(newEvent));
	}
}
