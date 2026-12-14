package dto

import (
	"sundance/backend/services/forms/internal/core/domain"
	"sundance/backend/services/forms/internal/core/ports/commands"
)

type InteractionRequest struct {
	ID          *string                  `json:"id"`
	Trigger     string                   `json:"trigger" validate:"required"`
	Expressions []*RuleExpressionRequest `json:"expressions" validate:"dive"`
	Actions     []ActionRequest          `json:"actions" validate:"dive"`
	Position    float32                  `json:"position" validate:"gte=0,lte=50"`
}

type InteractionResponse struct {
	ID          domain.InteractionID      `json:"id"`
	Trigger     domain.InteractionTrigger `json:"trigger"`
	Expressions []*RuleExpressionResponse `json:"expressions"`
	Actions     []*ActionResponse         `json:"actions"`
	Position    float32                   `json:"position"`
}

func fromInteractionRequest(dto InteractionRequest) (commands.InteractionData, error) {
	i := commands.InteractionData{}

	actions, err := requestToActionData(dto.Actions)
	if err != nil {
		return i, err
	}

	i.ID = dto.ID
	i.Trigger = dto.Trigger
	i.Expressions = requestsToRuleExpressionData(dto.Expressions)
	i.Actions = actions
	i.Position = dto.Position

	return i, nil
}

func requestsToInteractionData(dtos []InteractionRequest) ([]commands.InteractionData, error) {
	interactions := make([]commands.InteractionData, 0, len(dtos))
	for _, dto := range dtos {
		i, err := fromInteractionRequest(dto)
		if err != nil {
			return nil, err
		}
		interactions = append(interactions, i)
	}
	return interactions, nil
}

func toInteractionResponse(interaction *domain.Interaction) *InteractionResponse {
	var expressions []*RuleExpressionResponse
	if interaction.Condition != nil {
		expressions = ruleExpressionsToResponse(interaction.Condition.GetExpressions())
	}

	return &InteractionResponse{
		ID:          interaction.ID,
		Trigger:     interaction.Trigger,
		Expressions: expressions,
		Actions:     actionsToResponses(interaction.GetActions()),
		Position:    interaction.GetPosition(),
	}
}

func interactionsToResponse(interactions []*domain.Interaction) []*InteractionResponse {
	dtos := make([]*InteractionResponse, 0, len(interactions))
	for _, i := range interactions {
		dtos = append(dtos, toInteractionResponse(i))
	}
	return dtos
}
