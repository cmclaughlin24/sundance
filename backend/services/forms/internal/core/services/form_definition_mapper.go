package services

import (
	"errors"
	"fmt"
	"sundance/backend/pkg/common"
	"sundance/backend/services/forms/internal/core/domain"
	"sundance/backend/services/forms/internal/core/ports/commands"
)

type referenceKeyType string

const (
	referenceKeyTypePage    referenceKeyType = "page"
	referenceKeyTypeSection referenceKeyType = "section"
	referenceKeyTypeElement referenceKeyType = "element"
)

var (
	ErrDuplicateFormKey    = errors.New("duplicate form key")
	ErrInvalidReferenceKey = errors.New("invalid reference key")
)

type ruleUpdater interface {
	ReplaceRules(...*domain.Rule) error
}

type interactionGetter interface {
	GetInteraction(domain.InteractionID) *domain.Interaction
}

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

type formDefinitionMapper struct {
	pageData       []commands.PageData
	ruleData       []commands.RuleData
	formKeys       map[string]formKey
	actionKeys     map[string]bool
	expressionKeys map[string]bool
}

func newFormDefinitionMapper(pageData []commands.PageData, ruleData []commands.RuleData) *formDefinitionMapper {
	return &formDefinitionMapper{
		pageData:       pageData,
		ruleData:       ruleData,
		formKeys:       make(map[string]formKey),
		actionKeys:     make(map[string]bool),
		expressionKeys: make(map[string]bool),
	}
}

func (m *formDefinitionMapper) createFormDefinition() ([]*domain.Page, []*domain.Rule, error) {
	pages := make([]*domain.Page, 0, len(m.pageData))
	for _, p := range m.pageData {
		page, err := m.createPage(p)
		if err != nil {
			return nil, nil, err
		}

		pages = append(pages, page)
	}

	rules, err := m.createRules(m.ruleData)
	if err != nil {
		return nil, nil, err
	}

	if err := m.validate(); err != nil {
		return nil, nil, err
	}

	return pages, rules, nil
}

func (m *formDefinitionMapper) updateFormDefinition(version *domain.FormVersion) ([]*domain.Page, []*domain.Rule, error) {
	pages := make([]*domain.Page, 0, len(m.pageData))
	for _, p := range m.pageData {
		if p.ID != nil {
			page := version.GetPage(domain.PageID(*p.ID))

			if page == nil {
				return nil, nil, fmt.Errorf("%w; page id=%s", common.ErrNotFound, *p.ID)
			}

			if err := m.updatePage(p, page); err != nil {
				return nil, nil, err
			}

			pages = append(pages, page)
		} else {
			page, err := m.createPage(p)
			if err != nil {
				return nil, nil, err
			}

			pages = append(pages, page)
		}
	}

	rules, err := m.createRules(m.ruleData)
	if err != nil {
		return nil, nil, err
	}

	if err := m.validate(); err != nil {
		return nil, nil, err
	}

	return pages, rules, nil
}

func (m *formDefinitionMapper) createPage(p commands.PageData) (*domain.Page, error) {
	page, err := domain.NewPage(p.Key, p.Name, p.Position)
	if err != nil {
		return nil, err
	}

	sections := make([]*domain.Section, 0, len(p.SectionsData))
	for _, s := range p.SectionsData {
		section, err := m.createSection(s)
		if err != nil {
			return nil, err
		}

		sections = append(sections, section)
		m.trackFormKey(referenceKeyTypeSection, section.Key, page.Key, section.IsRepeatable())
	}

	if err := page.AddSections(sections...); err != nil {
		return nil, err
	}

	rules, err := m.createRules(p.Rules)
	if err != nil {
		return nil, err
	}

	if err := page.SetRules(rules...); err != nil {
		return nil, err
	}

	m.trackFormKey(referenceKeyTypePage, page.Key, "", false)
	return page, nil
}

func (m *formDefinitionMapper) updatePage(p commands.PageData, page *domain.Page) error {
	if err := page.Update(p.Key, p.Name, p.Position); err != nil {
		return err
	}

	sections := make([]*domain.Section, 0, len(p.SectionsData))
	for _, s := range p.SectionsData {
		if s.ID != nil {
			section := page.GetSection(domain.SectionID(*s.ID))

			if section == nil {
				return fmt.Errorf("%w; section id=%s", common.ErrNotFound, *s.ID)
			}

			if err := m.updateSection(s, section); err != nil {
				return err
			}

			sections = append(sections, section)
			m.trackFormKey(referenceKeyTypeSection, section.Key, page.Key, section.IsRepeatable())
		} else {
			section, err := m.createSection(s)
			if err != nil {
				return err
			}

			sections = append(sections, section)
			m.trackFormKey(referenceKeyTypeSection, section.Key, page.Key, section.IsRepeatable())
		}
	}

	if err := page.ReplaceSections(sections...); err != nil {
		return err
	}

	if err := m.updateRules(p.Rules, page); err != nil {
		return err
	}

	m.trackFormKey(referenceKeyTypePage, page.Key, "", false)
	return nil
}

func (m *formDefinitionMapper) createSection(s commands.SectionData) (*domain.Section, error) {
	repeat := s.Repeat.ToDomain()

	section, err := domain.NewSection(s.Key, s.Name, s.Position, repeat)
	if err != nil {
		return nil, err
	}

	elements := make([]*domain.Element, 0, len(s.ElementsData))
	for _, f := range s.ElementsData {
		element, err := m.createElement(f)
		if err != nil {
			return nil, err
		}

		elements = append(elements, element)
		m.trackFormKey(referenceKeyTypeElement, element.Key, section.Key, section.IsRepeatable())
	}

	if err := section.AddElements(elements...); err != nil {
		return nil, err
	}

	rules, err := m.createRules(s.Rules)
	if err != nil {
		return nil, err
	}

	if err := section.SetRules(rules...); err != nil {
		return nil, err
	}

	return section, nil
}

func (m *formDefinitionMapper) updateSection(s commands.SectionData, section *domain.Section) error {
	repeat := s.Repeat.ToDomain()

	if err := section.Update(s.Key, s.Name, s.Position, repeat); err != nil {
		return err
	}

	elements := make([]*domain.Element, 0, len(s.ElementsData))
	for _, f := range s.ElementsData {
		if f.ID != nil {
			element := section.GetElement(domain.ElementID(*f.ID))

			if element == nil {
				return fmt.Errorf("%w; element id=%s", common.ErrNotFound, *f.ID)
			}

			if err := m.updateElement(f, element); err != nil {
				return err
			}

			elements = append(elements, element)
			m.trackFormKey(referenceKeyTypeElement, element.Key, section.Key, section.IsRepeatable())
		} else {
			element, err := m.createElement(f)
			if err != nil {
				return err
			}

			elements = append(elements, element)
			m.trackFormKey(referenceKeyTypeElement, element.Key, section.Key, section.IsRepeatable())
		}
	}

	if err := section.ReplaceElements(elements...); err != nil {
		return err
	}

	if err := m.updateRules(s.Rules, section); err != nil {
		return err
	}

	return nil
}

func (m *formDefinitionMapper) createElement(f commands.ElementData) (*domain.Element, error) {
	element, err := domain.NewElement(f.Key, f.Name, f.Description, domain.ElementType(f.Type), f.Attributes, f.Position)
	if err != nil {
		return nil, err
	}

	for _, t := range f.Tags {
		err := element.AddTags(domain.ElementTagMappingConfig{
			TagVersionID:   domain.TagVersionID(t.TagVersionID),
			Priority:       t.Priority,
			HasStaticValue: t.HasStaticValue,
			StaticValue:    t.StaticValue,
		})

		if err != nil {
			return nil, err
		}
	}

	rules, err := m.createRules(f.Rules)
	if err != nil {
		return nil, err
	}

	if err := element.SetRules(rules...); err != nil {
		return nil, err
	}

	interactions, err := m.createInteractions(f.Interactions)
	if err != nil {
		return nil, err
	}

	if err := element.AddInteractions(interactions...); err != nil {
		return nil, err
	}

	m.trackExpressionKeys(element.Attributes.GetReferencedKeys()...)
	return element, nil
}

func (m *formDefinitionMapper) updateElement(f commands.ElementData, element *domain.Element) error {
	interactions, err := m.updateInteractions(f.Interactions, element)
	if err != nil {
		return err
	}

	if err := element.Update(f.Key, f.Name, f.Description, domain.ElementType(f.Type), f.Attributes, f.Position, interactions); err != nil {
		return err
	}

	tags := make([]domain.ElementTagMappingConfig, 0, len(f.Tags))
	for _, etm := range f.Tags {
		tags = append(tags, domain.ElementTagMappingConfig{
			TagVersionID:   domain.TagVersionID(etm.TagVersionID),
			Priority:       etm.Priority,
			HasStaticValue: etm.HasStaticValue,
			StaticValue:    etm.StaticValue,
		})
	}

	if err := element.ReplaceTags(tags...); err != nil {
		return err
	}

	if err := m.updateRules(f.Rules, element); err != nil {
		return err
	}

	m.trackExpressionKeys(element.Attributes.GetReferencedKeys()...)
	return nil
}

func (m *formDefinitionMapper) createInteractions(data []commands.InteractionData) ([]*domain.Interaction, error) {
	interactions := make([]*domain.Interaction, 0, len(data))

	for _, i := range data {
		interaction, err := m.createInteraction(i)
		if err != nil {
			return nil, err
		}

		interactions = append(interactions, interaction)
	}

	return interactions, nil
}

func (m *formDefinitionMapper) updateInteractions(data []commands.InteractionData, updater interactionGetter) ([]*domain.Interaction, error) {
	interactions := make([]*domain.Interaction, 0, len(data))

	for _, i := range data {
		if i.ID != nil {
			interaction := updater.GetInteraction(domain.InteractionID(*i.ID))

			if interaction == nil {
				return nil, fmt.Errorf("%w; interaction id=%s", common.ErrNotFound, *i.ID)
			}

			if err := m.updateInteraction(i, interaction); err != nil {
				return nil, err
			}

			interactions = append(interactions, interaction)
		} else {
			interaction, err := m.createInteraction(i)
			if err != nil {
				return nil, err
			}

			interactions = append(interactions, interaction)
		}
	}

	return interactions, nil
}

func (m *formDefinitionMapper) createInteraction(i commands.InteractionData) (*domain.Interaction, error) {
	condition, err := m.createCondition(i.Expressions)
	if err != nil {
		return nil, err
	}

	interaction, err := domain.NewInteraction(domain.InteractionTrigger(i.Trigger), condition, i.Position)
	if err != nil {
		return nil, err
	}

	actions, err := m.createActions(i.Actions)
	if err != nil {
		return nil, err
	}

	if err := interaction.AddActions(actions...); err != nil {
		return nil, err
	}

	return interaction, nil
}

func (m *formDefinitionMapper) updateInteraction(i commands.InteractionData, interaction *domain.Interaction) error {
	condition, err := m.createCondition(i.Expressions)
	if err != nil {
		return err
	}

	actions := make([]*domain.Action, 0, len(i.Actions))
	for _, a := range i.Actions {
		if a.ID != nil {
			action := interaction.GetAction(domain.ActionID(*a.ID))

			if action == nil {
				return fmt.Errorf("%w; action id=%s", common.ErrNotFound, *a.ID)
			}

			if err := action.Update(domain.ActionType(a.Type), a.Attributes, a.Position); err != nil {
				return err
			}

			m.trackActionKeys(action.Attributes.GetReferencedKeys()...)
			actions = append(actions, action)
		} else {
			action, err := domain.NewAction(domain.ActionType(a.Type), a.Attributes, a.Position)
			if err != nil {
				return err
			}

			m.trackActionKeys(action.Attributes.GetReferencedKeys()...)
			actions = append(actions, action)
		}
	}

	if err := interaction.Update(domain.InteractionTrigger(i.Trigger), condition, i.Position, actions); err != nil {
		return err
	}

	return nil
}

func (m *formDefinitionMapper) createCondition(data []commands.RuleExpressionData) (*domain.Condition, error) {
	expressions, err := m.createRuleExpressions(data)
	if err != nil {
		return nil, err
	}

	if len(expressions) == 0 {
		return nil, nil
	}

	condition := &domain.Condition{}
	if err := condition.AddExpressions(expressions...); err != nil {
		return nil, err
	}

	return condition, nil
}

func (m *formDefinitionMapper) createActions(data []commands.ActionData) ([]*domain.Action, error) {
	actions := make([]*domain.Action, 0, len(data))

	for _, a := range data {
		action, err := domain.NewAction(domain.ActionType(a.Type), a.Attributes, a.Position)
		if err != nil {
			return nil, err
		}

		m.trackActionKeys(action.Attributes.GetReferencedKeys()...)
		actions = append(actions, action)
	}

	return actions, nil
}

func (m *formDefinitionMapper) createRules(ruleData []commands.RuleData) ([]*domain.Rule, error) {
	rules := make([]*domain.Rule, 0, len(ruleData))

	for _, r := range ruleData {
		rule, err := m.createRule(r)
		if err != nil {
			return nil, err
		}

		rules = append(rules, rule)
	}

	return rules, nil
}

func (m *formDefinitionMapper) updateRules(ruleData []commands.RuleData, updater ruleUpdater) error {
	rules := make([]*domain.Rule, 0, len(ruleData))

	for _, r := range ruleData {
		rule, err := m.createRule(r)
		if err != nil {
			return err
		}

		rules = append(rules, rule)
	}

	if err := updater.ReplaceRules(rules...); err != nil {
		return err
	}

	return nil
}

func (m *formDefinitionMapper) createRule(r commands.RuleData) (*domain.Rule, error) {
	rule, err := domain.NewRule(domain.RuleType(r.Type))
	if err != nil {
		return nil, err
	}

	expressions, err := m.createRuleExpressions(r.Expressions)
	if err != nil {
		return nil, err
	}

	if err := rule.AddExpressions(expressions...); err != nil {
		return nil, err
	}

	return rule, nil
}

func (m *formDefinitionMapper) createRuleExpressions(data []commands.RuleExpressionData) ([]*domain.RuleExpression, error) {
	expressions := make([]*domain.RuleExpression, 0, len(data))

	for _, re := range data {
		expression, err := m.createRuleExpression(re)
		if err != nil {
			return nil, err
		}

		expressions = append(expressions, expression)
	}

	return expressions, nil
}

func (m *formDefinitionMapper) createRuleExpression(re commands.RuleExpressionData) (*domain.RuleExpression, error) {
	expression, err := domain.NewRuleExpression(
		domain.RuleExprSource{
			Type: domain.RuleExprSourceType(re.Source.Type),
			Key:  re.Source.Key,
		},
		domain.ExprOperator(re.Operator),
		re.Value,
		(*domain.JoinOperator)(re.JoinWithPrevious),
		re.Position,
	)
	if err != nil {
		return nil, err
	}

	if expression.Source.Type == domain.RuleExprSourceTypeField {
		m.trackExpressionKeys(expression.Source.Key)
	}

	return expression, nil
}

func (m *formDefinitionMapper) trackFormKey(keyType referenceKeyType, key, parentKey string, repeatable bool) {
	fk := m.formKeys[key]
	fk.increment(keyType)
	fk.parentKey = parentKey
	fk.repeatable = repeatable
	m.formKeys[key] = fk
}

func (m *formDefinitionMapper) trackExpressionKeys(keys ...string) {
	for _, key := range keys {
		m.expressionKeys[key] = true
	}
}

func (m *formDefinitionMapper) trackActionKeys(keys ...string) {
	for _, key := range keys {
		m.actionKeys[key] = true
	}
}

func (m *formDefinitionMapper) validate() error {
	if err := validateFormKeys(m.formKeys); err != nil {
		return err
	}

	for key := range m.actionKeys {
		if !m.hasFormKey(referenceKeyTypeElement, key) {
			return fmt.Errorf("%w; key=%s used in action but no element with such key exists", ErrInvalidReferenceKey, key)
		}
	}

	for key := range m.expressionKeys {
		if !m.hasFormKey(referenceKeyTypeElement, key) {
			return fmt.Errorf("%w; key=%s used in expression but no element with such key exists", ErrInvalidReferenceKey, key)
		}
	}
	return nil
}

func (m *formDefinitionMapper) hasFormKey(keyType referenceKeyType, key string) bool {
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
