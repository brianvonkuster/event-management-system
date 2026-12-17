namespace EventManagement.WebApi.Events.UpdateEvent;

using EventManagement.WebApi.Data;
using EventManagement.WebApi.Validation;
using Microsoft.AspNetCore.Http.HttpResults;

internal static class UpdateEventEndpoint
{
	public static void Map(RouteGroupBuilder events)
	{
		events.MapPut("/{eventId:guid}", Handle)
			.WithValidator<UpdateEventRequest>();
	}

	/// <summary>Replaces an event's details.</summary>
	/// <remarks>An event that has already started can still be corrected, as long as its date stays the same.</remarks>
	/// <response code="200">The updated event.</response>
	/// <response code="400">What to correct, listed by field.</response>
	/// <response code="404">There is no event with this id.</response>
	private static Results<Ok<EventResponse>, NotFound> Handle([AsParameters] UpdateEventRequest request, EventStore store)
	{
		if (!store.Events.TryGetValue(request.EventId, out var storedEvent))
		{
			return TypedResults.NotFound();
		}

		storedEvent.Title = request.Body.Title.Trim();
		storedEvent.Description = request.Body.Description?.Trim() ?? string.Empty;
		storedEvent.StartsAt = request.Body.StartsAt.ToUniversalTime();
		storedEvent.MaxCapacity = request.Body.MaxCapacity;

		return TypedResults.Ok(EventResponse.From(storedEvent));
	}
}
