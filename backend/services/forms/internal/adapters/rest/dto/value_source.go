package dto

import "sundance/backend/services/forms/internal/core/domain"

type ValueSourceResponse struct {
	Type     domain.ValueSourceType `json:"type"`
	Property string                 `json:"property"`
	Value    any                    `json:"value"`
}

func toValueSourceResponse(valueSource domain.ValueSource) ValueSourceResponse {
	return ValueSourceResponse{
		Type:     valueSource.Type,
		Property: valueSource.Property,
		Value:    valueSource.Value,
	}
}
