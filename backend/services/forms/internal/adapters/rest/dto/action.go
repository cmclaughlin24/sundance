package dto

import (
	"sundance/backend/services/forms/internal/core/domain"
	"sundance/backend/services/forms/internal/core/ports/commands"
)

type ActionRequest struct {
	ID         *string `json:"id"`
	Type       string  `json:"type" validate:"required"`
	Attributes any     `json:"attributes" swaggertype:"object"`
	Position   float32 `json:"position" validate:"gte=0,lte=50"`
}

type ActionResponse struct {
	ID         domain.ActionID   `json:"id"`
	Type       domain.ActionType `json:"type"`
	Attributes any               `json:"attributes" swaggertype:"object"`
	Position   float32           `json:"position"`
}

func fromActionRequest(dto ActionRequest) (commands.ActionData, error) {
	action := commands.ActionData{}

	attr, err := fromActionAttributesRequest(domain.ActionType(dto.Type), dto.Attributes)
	if err != nil {
		return action, err
	}

	action.ID = dto.ID
	action.Type = dto.Type
	action.Attributes = attr
	action.Position = dto.Position

	return action, nil
}

func requestToActionData(dtos []ActionRequest) ([]commands.ActionData, error) {
	actions := make([]commands.ActionData, 0, len(dtos))
	for _, dto := range dtos {
		a, err := fromActionRequest(dto)
		if err != nil {
			return nil, err
		}
		actions = append(actions, a)
	}
	return actions, nil
}

func toActionResponse(action *domain.Action) *ActionResponse {
	return &ActionResponse{
		ID:         action.ID,
		Type:       action.Type,
		Attributes: toActionAttributesResponse(action.Attributes),
		Position:   action.GetPosition(),
	}
}

func actionsToResponses(actions []*domain.Action) []*ActionResponse {
	dtos := make([]*ActionResponse, 0, len(actions))
	for _, a := range actions {
		dtos = append(dtos, toActionResponse(a))
	}
	return dtos
}
