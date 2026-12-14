package documents

import "sundance/backend/services/forms/internal/core/domain"

type conditionDocument struct {
	Expressions []*ruleExpressionDocument `bson:"expressions"`
}

func toConditionDocument(c *domain.Condition) *conditionDocument {
	if c == nil {
		return nil
	}

	var expressions []*ruleExpressionDocument
	for _, e := range c.GetExpressions() {
		expressions = append(expressions, toRuleExpressionDocument(e))
	}

	return &conditionDocument{expressions}
}

type interactionDocument struct {
	ID        string             `bson:"_id"`
	Trigger   string             `bson:"trigger"`
	Condition *conditionDocument `bson:"condition"`
	Actions   []*actionDocument  `bson:"actions"`
	Position  float32            `bson:"position"`
}

func toInteractionDocument(i *domain.Interaction) (*interactionDocument, error) {
	actions, err := actionsToDocuments(i.GetActions())
	if err != nil {
		return nil, err
	}

	doc := &interactionDocument{
		ID:        string(i.ID),
		Trigger:   string(i.Trigger),
		Condition: toConditionDocument(i.Condition),
		Actions:   actions,
		Position:  i.GetPosition(),
	}

	return doc, nil
}

func interactionsToDocuments(interactions []*domain.Interaction) ([]*interactionDocument, error) {
	docs := make([]*interactionDocument, 0, len(interactions))
	for _, i := range interactions {
		d, err := toInteractionDocument(i)
		if err != nil {
			return nil, err
		}

		docs = append(docs, d)
	}

	return docs, nil
}
