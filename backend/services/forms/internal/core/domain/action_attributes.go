package domain

import (
	"errors"
	"fmt"
	"reflect"
	"sundance/backend/pkg/common/validate"
)

var (
	ErrInvalidActionAttributes = errors.New("invalid action attributes")
)

type ActionAttributes interface {
	GetReferencedKeys() []string
	isActionAttributes() bool
	validate() error
}

func validateActionAttributes(attr ActionAttributes) error {
	if attr == nil || reflect.ValueOf(attr).IsNil() {
		return fmt.Errorf("action attributes cannot be nil; %w", ErrInvalidActionAttributes)
	}

	return attr.validate()
}

type baseActionAttributes struct{}

func (a *baseActionAttributes) isActionAttributes() bool {
	return true
}

type SetValueActionAttributes struct {
	baseActionAttributes
	TargetElementKey string `validate:"required"`
	Source           ValueSource
}

func (a *SetValueActionAttributes) GetReferencedKeys() []string {
	return []string{a.TargetElementKey}
}

func (a *SetValueActionAttributes) validate() error {
	if err := a.Source.validate(); err != nil {
		return err
	}

	return validate.ValidateStruct(a)
}

type ClearValueActionAttributes struct {
	baseActionAttributes
	TargetElementKey string `validate:"required"`
}

func (a *ClearValueActionAttributes) GetReferencedKeys() []string {
	return []string{a.TargetElementKey}
}

func (a *ClearValueActionAttributes) validate() error {
	return validate.ValidateStruct(a)
}
