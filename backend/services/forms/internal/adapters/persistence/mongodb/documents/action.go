package documents

import (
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
