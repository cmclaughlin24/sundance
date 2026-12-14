package domain

import (
	"errors"
	"fmt"
	"strings"
	"sundance/backend/pkg/common/stratreg"
	"sundance/backend/pkg/common/validate"
)

type ValueSourceType string

const (
	ValueSourceTypeStatic   ValueSourceType = "static"
	ValueSourceTypeElement  ValueSourceType = "element"
	ValueSourceTypeProperty ValueSourceType = "property"
)

var (
	ErrInvalidValueSource     = errors.New("invalid value source")
	ErrInvalidValueSourceType = errors.New("invalid value source type")

	isValidValueSourceType = validate.NewTypeValidator([]ValueSourceType{
		ValueSourceTypeStatic,
		ValueSourceTypeElement,
		ValueSourceTypeProperty,
	})
)

type ValueSource struct {
	Type     ValueSourceType
	Property string
	Value    any
}

func NewValueSource(sourceType ValueSourceType, property string, value any) (*ValueSource, error) {
	v := &ValueSource{
		Type:     sourceType,
		Property: property,
		Value:    value,
	}

	if err := v.validate(); err != nil {
		return nil, err
	}

	return v, nil
}

func (v *ValueSource) validate() error {
	if !isValidValueSourceType(v.Type) {
		return fmt.Errorf("value source type %s; %w", v.Type, ErrInvalidValueSourceType)
	}

	validator, err := valueSourceValidators.Get(v.Type)
	if err != nil {
		return fmt.Errorf("cannot validate value source type %s; %w", v.Type, err)
	}

	return validator(v)
}

var valueSourceValidators = stratreg.New[ValueSourceType, func(*ValueSource) error]().
	Set(ValueSourceTypeStatic, func(vs *ValueSource) error {
		if vs.Property != "" {
			return fmt.Errorf("static value source cannot specify a property; %w", ErrInvalidValueSource)
		}

		if vs.Value == nil {
			return fmt.Errorf("static value source requires a value; %w", ErrInvalidValueSource)
		}

		return nil
	}).
	Set(ValueSourceTypeElement, func(vs *ValueSource) error {
		if vs.Property != "" {
			return fmt.Errorf("element value source cannot specify a property; %w", ErrInvalidValueSource)
		}

		if vs.Value != nil {
			return fmt.Errorf("element value source cannot specify a static value; %w", ErrInvalidValueSource)
		}

		return nil
	}).
	Set(ValueSourceTypeProperty, func(vs *ValueSource) error {
		if strings.TrimSpace(vs.Property) == "" {
			return fmt.Errorf("property value source requires a property; %w", ErrInvalidValueSource)
		}

		if vs.Value != nil {
			return fmt.Errorf("property value source cannot specify a static value; %w", ErrInvalidValueSource)
		}

		return nil
	})
