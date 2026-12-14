package strategies

import (
	"context"
	"log/slog"
	"sundance/backend/services/forms/internal/core/domain"
	"sundance/backend/services/forms/internal/core/ports"
)

type SearchElementDefinitionStrategy struct {
	logger *slog.Logger
}

func NewSearchElementDefinitionStrategy(logger *slog.Logger) ports.ElementDefinitionStrategy {
	return &SearchElementDefinitionStrategy{
		logger: logger,
	}
}

func (s *SearchElementDefinitionStrategy) Description() string {
	return ""
}

func (s *SearchElementDefinitionStrategy) Attributes() []ports.AttributeDescriptor {
	return reflectAttributes[*domain.SearchElementAttributes]()
}

func (s *SearchElementDefinitionStrategy) SupportedTriggers() []domain.InteractionTrigger {
	return domain.GetSupportedInteractionTriggers(domain.ElementTypeSearch)
}

func (s *SearchElementDefinitionStrategy) Validate(ctx context.Context, element domain.Element, sv domain.SubmissionValue) error {
	return nil
}
