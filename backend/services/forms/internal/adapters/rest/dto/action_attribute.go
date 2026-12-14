package dto

import (
	"encoding/json"
	"errors"
	"fmt"
	"sundance/backend/pkg/common/stratreg"
	"sundance/backend/services/forms/internal/core/domain"
)

var (
	ErrActionAttributesParse = errors.New("failed to deserialize action attributes")
)

var actionAttributeParsers = stratreg.New[domain.ActionType, func([]byte) (domain.ActionAttributes, error)]().
	Set(domain.ActionTypeSetValue, func(b []byte) (domain.ActionAttributes, error) {
		return parseActionAttributes[*domain.SetValueActionAttributes](b)
	}).
	Set(domain.ActionTypeClearValue, func(b []byte) (domain.ActionAttributes, error) {
		return parseActionAttributes[*domain.ClearValueActionAttributes](b)
	})

func fromActionAttributesRequest(actionType domain.ActionType, raw any) (domain.ActionAttributes, error) {
	if actionType == "" {
		return nil, errors.New("action type is required")
	}

	attrBytes, err := json.Marshal(raw)

	if err != nil {
		return nil, fmt.Errorf("%w: %w", ErrActionAttributesParse, err)
	}

	strategy, err := actionAttributeParsers.Get(domain.ActionType(actionType))

	if err != nil {
		return nil, fmt.Errorf("%w: %w", ErrActionAttributesParse, err)
	}

	return strategy(attrBytes)
}

func parseActionAttributes[T domain.ActionAttributes](data []byte) (domain.ActionAttributes, error) {
	var attributes T

	if err := json.Unmarshal(data, &attributes); err != nil {
		return nil, fmt.Errorf("%w: %w", ErrActionAttributesParse, err)
	}

	return attributes, nil
}

type setValueActionAttributesResponse struct {
	TargetElementID domain.ElementID    `json:"targetElementId"`
	Source          ValueSourceResponse `json:"source"`
}

type clearValueActionAttributesResponse struct {
	TargetElementID domain.ElementID `json:"targetElementId"`
}

func toActionAttributesResponse(attr domain.ActionAttributes) any {
	switch t := attr.(type) {
	case *domain.SetValueActionAttributes:
		return setValueActionAttributesResponse{
			TargetElementID: t.TargetElementID,
			Source:          toValueSourceResponse(t.Source),
		}
	case *domain.ClearValueActionAttributes:
		return clearValueActionAttributesResponse{
			TargetElementID: t.TargetElementID,
		}
	default:
		return nil
	}
}
