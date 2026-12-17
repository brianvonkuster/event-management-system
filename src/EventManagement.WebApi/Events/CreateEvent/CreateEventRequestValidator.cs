namespace EventManagement.WebApi.Events.CreateEvent;

using FluentValidation;

internal sealed class CreateEventRequestValidator : AbstractValidator<CreateEventRequest>
{
	public CreateEventRequestValidator(TimeProvider timeProvider)
	{
		this.RuleFor(request => request.Title).ValidTitle();
		this.RuleFor(request => request.Description).ValidDescription();
		this.RuleFor(request => request.MaxCapacity).ValidMaxCapacity();
		this.RuleFor(request => request.StartsAt)
			.Must(timeProvider.IsInFuture).WithMessage(EventRules.DateNotInFutureMessage);
	}
}
