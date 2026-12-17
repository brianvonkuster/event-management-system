namespace EventManagement.WebApi.Validation;

using System.Text.Json;
using FluentValidation;

internal static class ValidationExtensions
{
	// Runs the request's validator before the handler, and returns a 400 with the errors per field
	public static RouteHandlerBuilder WithValidator<TRequest>(this RouteHandlerBuilder endpoint)
	{
		return endpoint
			.AddEndpointFilter(async (context, next) =>
			{
				// Filters also run when the body is empty. The status is already 400 then, and the body is null.
				if (context.HttpContext.Response.StatusCode == StatusCodes.Status400BadRequest)
				{
					return TypedResults.Problem(statusCode: StatusCodes.Status400BadRequest, title: "Send a JSON body.");
				}

				var request = context.Arguments.OfType<TRequest>().Single();
				var validator = context.HttpContext.RequestServices.GetRequiredService<IValidator<TRequest>>();
				var result = await validator.ValidateAsync(request, context.HttpContext.RequestAborted);

				return result.IsValid
					? await next(context)
					: TypedResults.ValidationProblem(ErrorsByJsonName(result.ToDictionary()));
			})
			.ProducesValidationProblem();
	}

	// The client knows a field as "title", whether the request holds it as Title or as Body.Title
	private static Dictionary<string, string[]> ErrorsByJsonName(IDictionary<string, string[]> errors)
	{
		return errors.ToDictionary(
			error => JsonNamingPolicy.CamelCase.ConvertName(error.Key.Split('.').Last()),
			error => error.Value);
	}
}
