package documents

import "sundance/backend/services/forms/internal/core/domain"

type conditionDocument struct {
	Expressions []*ruleExpressionDocument `bson:"expressions"`
}

func toConditionDocument(c *domain.Condition) *conditionDocument {
	if c == nil || len(c.GetExpressions()) == 0 {
		return nil
	}

	var expressions []*ruleExpressionDocument
	for _, e := range c.GetExpressions() {
		expressions = append(expressions, toRuleExpressionDocument(e))
	}

	return &conditionDocument{expressions}
}

func fromConditionDocument(d *conditionDocument) (*domain.Condition, error) {
	if d == nil || len(d.Expressions) == 0 {
		return nil, nil
	}

	c := &domain.Condition{}
	expressions := documentsToRuleExpressions(d.Expressions)

	if err := c.AddExpressions(expressions...); err != nil {
		return nil, err
	}

	return c, nil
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

func fromInteractionDocument(d *interactionDocument) (*domain.Interaction, error) {
	actions, err := documentsToActions(d.Actions)
	if err != nil {
		return nil, err
	}

	condition, err := fromConditionDocument(d.Condition)
	if err != nil {
		return nil, err
	}

	interaction := domain.HydrateInteraction(
		domain.InteractionID(d.ID),
		domain.InteractionTrigger(d.Trigger),
		condition,
		d.Position,
	)

	if err := interaction.AddActions(actions...); err != nil {
		return nil, err
	}

	return interaction, nil
}

func documentsToInteractions(docs []*interactionDocument) ([]*domain.Interaction, error) {
	interactions := make([]*domain.Interaction, 0, len(docs))
	for _, d := range docs {
		i, err := fromInteractionDocument(d)
		if err != nil {
			return nil, err
		}
		interactions = append(interactions, i)
	}

	return interactions, nil
}
