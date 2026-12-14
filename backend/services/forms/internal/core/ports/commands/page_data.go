package commands

import "sundance/backend/services/forms/internal/core/domain"

type RuleExprSourceData struct {
	Type string
	Key  string
}

type RuleExpressionData struct {
	Source           RuleExprSourceData
	Operator         string
	Value            any
	JoinWithPrevious *string
	Position         float32
}

type RuleData struct {
	ID          *string
	Type        string
	Expressions []RuleExpressionData
}

type InteractionData struct {
	ID          *string
	Trigger     string
	Expressions []RuleExpressionData
	Actions     []ActionData
	Position    float32
}

type ActionData struct {
	ID         *string
	Type       string
	Attributes domain.ActionAttributes
	Position   float32
}

type ElementTagMappingData struct {
	TagVersionID   string
	Priority       int
	HasStaticValue bool
	StaticValue    any
}

type ElementData struct {
	ID           *string
	Key          string
	Name         string
	Description  string
	Type         string
	Position     float32
	Attributes   domain.ElementAttributes
	Tags         []ElementTagMappingData
	Rules        []RuleData
	Interactions []InteractionData
}

type SectionData struct {
	ID           *string
	Key          string
	Name         string
	Position     float32
	Repeat       *SectionRepeatData
	ElementsData []ElementData
	Rules        []RuleData
}

type SectionRepeatData struct {
	MinInstances  int
	MaxInstances  *int
	AddLabel      *string
	InstanceLabel *string
}

func (s *SectionRepeatData) ToDomain() *domain.SectionRepeat {
	if s == nil {
		return nil
	}

	return &domain.SectionRepeat{
		MinInstances:  s.MinInstances,
		MaxInstances:  s.MaxInstances,
		AddLabel:      s.AddLabel,
		InstanceLabel: s.InstanceLabel,
	}
}

type PageData struct {
	ID           *string
	Key          string
	Name         string
	Position     float32
	SectionsData []SectionData
	Rules        []RuleData
}
