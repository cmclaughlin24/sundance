package domain

import (
	"errors"
	"fmt"
	"slices"
	"sundance/backend/pkg/common/validate"
)

type InteractionID string

type InteractionTrigger string

const (
	InteractionTriggerChange InteractionTrigger = "change"
	InteractionTriggerSelect InteractionTrigger = "select"
	InteractionTriggerClear  InteractionTrigger = "clear"
)

var (
	ErrInvalidInteraction         = errors.New("invalid interaction")
	ErrInvalidInteractionTrigger  = errors.New("invalid interaction trigger")
	ErrUnsupportedValueSourceType = errors.New("unsupported value source type for interaction trigger")

	isValidInteractionTrigger = validate.NewTypeValidator([]InteractionTrigger{
		InteractionTriggerChange,
		InteractionTriggerSelect,
		InteractionTriggerClear,
	})
)

type Interaction struct {
	ID        InteractionID
	Trigger   InteractionTrigger
	Condition *Condition
	actions   PositionElements[*Action]
	withPosition
}

func NewInteraction(
	trigger InteractionTrigger,
	condition *Condition,
	position float32,
) (*Interaction, error) {
	i := &Interaction{
		ID:        InteractionID(NewID()),
		Trigger:   trigger,
		Condition: condition,
		position:  position,
	}

	if err := i.validate(); err != nil {
		return nil, err
	}

	return i, nil
}

func HydrateInteraction(
	id InteractionID,
	trigger InteractionTrigger,
	condition *Condition,
	position float32,
	actions []*Action,
) *Interaction {
	return &Interaction{
		ID:        id,
		Trigger:   trigger,
		Condition: condition,
		position:  position,
		actions:   actions,
	}
}

func (i *Interaction) Update(trigger InteractionTrigger, condition *Condition, position float32, actions []*Action) error {
	if i == nil {
		return ErrInvalidInteraction
	}

	cpy := *i
	cpy.Trigger = trigger
	cpy.Condition = condition
	cpy.position = position

	if actions != nil {
		if err := cpy.actions.replace(actions...); err != nil {
			return err
		}
	}

	if err := cpy.validate(); err != nil {
		return err
	}

	*i = cpy

	return nil
}

func (i *Interaction) GetActions() PositionElements[*Action] {
	return i.actions
}

func (i *Interaction) GetAction(id ActionID) *Action {
	for _, a := range i.actions {
		if a.ID == id {
			return a
		}
	}
	return nil
}

func (i *Interaction) AddActions(actions ...*Action) error {
	if i == nil {
		return ErrInvalidInteraction
	}

	if err := validateActionValueSources(i.Trigger, actions); err != nil {
		return err
	}

	return i.actions.add(actions...)
}

func (i *Interaction) validate() error {
	if ok := isValidInteractionTrigger(i.Trigger); !ok {
		return fmt.Errorf("interaction trigger %s; %w", i.Trigger, ErrInvalidInteractionTrigger)
	}

	if !isValidPosition(i.position) {
		return ErrInvalidPosition
	}

	if err := validateActionValueSources(i.Trigger, i.actions); err != nil {
		return err
	}

	return validate.ValidateStruct(i)
}

func validateActionValueSources(trigger InteractionTrigger, actions []*Action) error {
	for _, action := range actions {
		if action == nil {
			return ErrInvalidAction
		}

		switch attr := action.Attributes.(type) {
		case *SetValueActionAttributes:
			if attr == nil {
				return ErrInvalidActionAttributes
			}

			if !IsSupportedValueSourceType(trigger, attr.Source.Type) {
				return fmt.Errorf(
					"interaction trigger %s does not support value source type %s; %w",
					trigger,
					attr.Source.Type,
					ErrUnsupportedValueSourceType,
				)
			}
		}
	}

	return nil
}

type withInteractions struct {
	interactions PositionElements[*Interaction]
}

func (b *withInteractions) GetInteractions() PositionElements[*Interaction] {
	return b.interactions
}

func (b *withInteractions) GetInteraction(id InteractionID) *Interaction {
	for _, i := range b.interactions {
		if i.ID == id {
			return i
		}
	}
	return nil
}

func (b *withInteractions) GetInteractionsByTrigger(trigger InteractionTrigger) PositionElements[*Interaction] {
	var interactions PositionElements[*Interaction]
	for _, i := range b.interactions {
		if i.Trigger == trigger {
			interactions = append(interactions, i)
		}
	}

	return interactions
}

func (b *withInteractions) AddInteractions(interactions ...*Interaction) error {
	return b.interactions.add(interactions...)
}

func (b *withInteractions) ReplaceInteractions(interactions ...*Interaction) error {
	return b.interactions.replace(interactions...)
}

var supportedValueSourceTypes = map[InteractionTrigger][]ValueSourceType{
	InteractionTriggerChange: {
		ValueSourceTypeStatic,
		ValueSourceTypeElement,
	},
	InteractionTriggerSelect: {
		ValueSourceTypeStatic,
		ValueSourceTypeElement,
		ValueSourceTypeProperty,
	},
	InteractionTriggerClear: {
		ValueSourceTypeStatic,
	},
}

func GetSupportedValueSourceTypes(trigger InteractionTrigger) []ValueSourceType {
	return slices.Clone(supportedValueSourceTypes[trigger])
}

func IsSupportedValueSourceType(trigger InteractionTrigger, sourceType ValueSourceType) bool {
	return slices.Contains(supportedValueSourceTypes[trigger], sourceType)
}
