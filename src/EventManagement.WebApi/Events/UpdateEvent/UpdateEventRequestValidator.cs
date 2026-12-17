namespace EventManagement.WebApi.Events.UpdateEvent;

using EventManagement.WebApi.Data;
using FluentValidation;

internal sealed class UpdateEventRequestValidator : AbstractValidator<UpdateEventRequest>
{
	public UpdateEventRequestValidator(EventStore store, TimeProvider timeProvider)
	{
		this.RuleFor(request => request.Body.Title).ValidTitle();
		this.RuleFor(request => request.Body.Description).ValidDescription();

		// An unchanged date is accepted, so that a past event's text can still be corrected
		this.RuleFor(request => request.Body.StartsAt)
			.Must((request, startsAt) => startsAt == FindEvent(request)?.StartsAt || timeProvider.IsInFuture(startsAt))
			.WithMessage(EventRules.DateNotInFutureMessage);

		this.RuleFor(request => request.Body.MaxCapacity)
			.Cascade(CascadeMode.Stop)
			.ValidMaxCapacity()
			.Must((request, maxCapacity) => maxCapacity >= RegisteredCount(request))
			.WithMessage(request => $"Enter {RegisteredCount(request):N0} or more, as that many people are registered.");

		// Null for an unknown event, which the handler answers with a 404
		Event? FindEvent(UpdateEventRequest request) => store.Events.GetValueOrDefault(request.EventId);

		int RegisteredCount(UpdateEventRequest request) => FindEvent(request)?.RegistrationsByEmail.Count ?? 0;
	}
}
