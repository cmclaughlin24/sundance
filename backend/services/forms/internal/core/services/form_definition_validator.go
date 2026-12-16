package services

import (
	"errors"
	"fmt"
	"sundance/backend/services/forms/internal/core/domain"
)

var (
	ErrDuplicateFormKey    = errors.New("duplicate form key")
	ErrInvalidReferenceKey = errors.New("invalid reference key")
)

type formKey struct {
	counts     map[referenceKeyType]int
	parentKey  string
	repeatable bool
}

func (fk *formKey) increment(keyType referenceKeyType) {
	if fk.counts == nil {
		fk.counts = make(map[referenceKeyType]int)
	}

	fk.counts[keyType]++
}

type formDefinitionValidator struct {
	formKeys       map[string]formKey
	actionKeys     map[string]bool
	expressionKeys map[string]bool
}

func newFormDefinitionValidator() *formDefinitionValidator {
	return &formDefinitionValidator{
		formKeys:       make(map[string]formKey),
		actionKeys:     make(map[string]bool),
		expressionKeys: make(map[string]bool),
	}
}

func (v *formDefinitionValidator) validate(pages []*domain.Page, rules []*domain.Rule) error {
	v.walk(pages, rules)

	if err := validateFormKeys(v.formKeys); err != nil {
		return err
	}

	for key := range v.actionKeys {
		if !v.hasFormKey(referenceKeyTypeElement, key) {
			return fmt.Errorf("%w; key=%s used in action but no element with such key exists", ErrInvalidReferenceKey, key)
		}
	}

	for key := range v.expressionKeys {
		if !v.hasFormKey(referenceKeyTypeElement, key) {
			return fmt.Errorf("%w; key=%s used in expression but no element with such key exists", ErrInvalidReferenceKey, key)
		}
	}

	return nil
}

func (v *formDefinitionValidator) walk(pages []*domain.Page, rules []*domain.Rule) {
	for _, rule := range rules {
		v.walkCondition(&rule.Condition)
	}

	for _, page := range pages {
		v.trackFormKey(referenceKeyTypePage, page.Key, "", false)
		v.walkRules(page.GetRules())

		for _, section := range page.GetSections() {
			v.trackFormKey(referenceKeyTypeSection, section.Key, page.Key, section.IsRepeatable())
			v.walkRules(section.GetRules())

			for _, element := range section.GetElements() {
				v.trackFormKey(referenceKeyTypeElement, element.Key, section.Key, section.IsRepeatable())
				v.walkRules(element.GetRules())

				if element.Attributes != nil {
					v.trackExpressionKeys(element.Attributes.GetReferencedKeys()...)
				}

				for _, interaction := range element.GetInteractions() {
					v.walkCondition(interaction.Condition)

					for _, action := range interaction.GetActions() {
						if action.Attributes != nil {
							v.trackActionKeys(action.Attributes.GetReferencedKeys()...)
						}
					}
				}
			}
		}
	}
}

func (v *formDefinitionValidator) walkRules(rules map[domain.RuleType]*domain.Rule) {
	for _, rule := range rules {
		v.walkCondition(&rule.Condition)
	}
}

func (v *formDefinitionValidator) walkCondition(condition *domain.Condition) {
	if condition == nil {
		return
	}

	for _, expression := range condition.GetExpressions() {
		if expression.Source.Type == domain.RuleExprSourceTypeField {
			v.trackExpressionKeys(expression.Source.Key)
		}
	}
}

func (v *formDefinitionValidator) trackFormKey(keyType referenceKeyType, key, parentKey string, repeatable bool) {
	fk := v.formKeys[key]
	fk.increment(keyType)
	fk.parentKey = parentKey
	fk.repeatable = repeatable
	v.formKeys[key] = fk
}

func (v *formDefinitionValidator) trackExpressionKeys(keys ...string) {
	for _, key := range keys {
		v.expressionKeys[key] = true
	}
}

func (v *formDefinitionValidator) trackActionKeys(keys ...string) {
	for _, key := range keys {
		v.actionKeys[key] = true
	}
}

func (m *formDefinitionValidator) hasFormKey(keyType referenceKeyType, key string) bool {
	return m.formKeys[key].counts[keyType] > 0
}

func validateFormKeys(keys map[string]formKey) error {
	for key, fk := range keys {
		total := 0
		for _, count := range fk.counts {
			total += count
		}

		if total > 1 {
			return fmt.Errorf("%w; key=%s", ErrDuplicateFormKey, key)
		}
	}

	return nil
}
