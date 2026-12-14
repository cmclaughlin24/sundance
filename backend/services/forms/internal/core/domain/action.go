package domain

import (
	"errors"
	"fmt"
	"sundance/backend/pkg/common/validate"
)

type ActionID string

type ActionType string

const (
	ActionTypeSetValue   ActionType = "set_value"
	ActionTypeClearValue ActionType = "clear_value"
)

var (
	ErrInvalidAction     = errors.New("invalid action")
	ErrInvalidActionType = errors.New("invalid action type")

	isValidActionType = validate.NewTypeValidator([]ActionType{
		ActionTypeSetValue,
		ActionTypeClearValue,
	})
)

type Action struct {
	ID         ActionID
	Type       ActionType
	Attributes ActionAttributes
	withPosition
}

func NewAction(actionType ActionType, attributes ActionAttributes, position float32) (*Action, error) {
	a := &Action{
		ID:         ActionID(NewID()),
		Type:       actionType,
		Attributes: attributes,
		position:   position,
	}

	if err := a.validate(); err != nil {
		return nil, err
	}

	return a, nil
}

func HydrateAction(id ActionID, actionType ActionType, attributes ActionAttributes, position float32) *Action {
	return &Action{
		ID:         id,
		Type:       actionType,
		Attributes: attributes,
		position:   position,
	}
}

func (a *Action) Update(actionType ActionType, attributes ActionAttributes, position float32) error {
	if a == nil {
		return ErrInvalidAction
	}

	cpy := *a
	cpy.Type = actionType
	cpy.Attributes = attributes
	cpy.position = position

	if err := cpy.validate(); err != nil {
		return err
	}

	*a = cpy

	return nil
}

func (a *Action) validate() error {
	if ok := isValidActionType(a.Type); !ok {
		return fmt.Errorf("action type %s; %w", a.Type, ErrInvalidActionType)
	}

	if !isValidPosition(a.position) {
		return ErrInvalidPosition
	}

	if err := validateActionAttributes(a.Attributes); err != nil {
		return err
	}

	if ok := isValidActionAttributes(a.Type, a.Attributes); !ok {
		return ErrInvalidActionAttributes
	}

	return validate.ValidateStruct(a)
}

func isValidActionAttributes(actionType ActionType, attr ActionAttributes) bool {
	switch attr.(type) {
	case *SetValueActionAttributes:
		return actionType == ActionTypeSetValue
	case *ClearValueActionAttributes:
		return actionType == ActionTypeClearValue
	default:
		return false
	}
}
