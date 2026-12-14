package documents

import (
	"sundance/backend/pkg/common/stratreg"
	"sundance/backend/services/forms/internal/core/domain"

	"go.mongodb.org/mongo-driver/v2/bson"
)

type actionDocument struct {
	ID         string   `bson:"_id"`
	Type       string   `bson:"type"`
	Attributes bson.Raw `bson:"attributes"`
	Position   float32  `bson:"position"`
}

func toActionDocument(a *domain.Action) (*actionDocument, error) {
	attr, err := bson.Marshal(a.Attributes)
	if err != nil {
		return nil, err
	}

	return &actionDocument{
		ID:         string(a.ID),
		Type:       string(a.Type),
		Attributes: attr,
		Position:   a.GetPosition(),
	}, nil
}

func actionsToDocuments(actions []*domain.Action) ([]*actionDocument, error) {
	docs := make([]*actionDocument, 0, len(actions))
	for _, a := range actions {
		d, err := toActionDocument(a)
		if err != nil {
			return nil, err
		}

		docs = append(docs, d)
	}

	return docs, nil
}

func fromActionDocument(d *actionDocument) (*domain.Action, error) {
	actionType := domain.ActionType(d.Type)
	attr, err := unmarshalActionAttributes(actionType, d.Attributes)
	if err != nil {
		return nil, err
	}

	return domain.HydrateAction(
		domain.ActionID(d.ID),
		actionType,
		attr,
		d.Position,
	), nil
}

func documentsToActions(docs []*actionDocument) ([]*domain.Action, error) {
	actions := make([]*domain.Action, 0, len(docs))
	for _, d := range docs {
		a, err := fromActionDocument(d)
		if err != nil {
			return nil, err
		}
		actions = append(actions, a)
	}

	return actions, nil
}

var actionAttributeParsers = stratreg.New[domain.ActionType, func(bson.Raw) (domain.ActionAttributes, error)]().
	Set(domain.ActionTypeSetValue, func(r bson.Raw) (domain.ActionAttributes, error) {
		return parseActionAttributes[*domain.SetValueActionAttributes](r)
	}).
	Set(domain.ActionTypeClearValue, func(r bson.Raw) (domain.ActionAttributes, error) {
		return parseActionAttributes[*domain.ClearValueActionAttributes](r)
	})

func unmarshalActionAttributes(actionType domain.ActionType, raw bson.Raw) (domain.ActionAttributes, error) {
	strategy, err := actionAttributeParsers.Get(actionType)

	if err != nil {
		return nil, err
	}

	return strategy(raw)
}

func parseActionAttributes[T domain.ActionAttributes](raw bson.Raw) (domain.ActionAttributes, error) {
	var attr T

	if err := bson.Unmarshal(raw, &attr); err != nil {
		return nil, err
	}

	return attr, nil
}
