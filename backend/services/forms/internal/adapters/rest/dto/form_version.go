package dto

import (
	"time"

	"sundance/backend/services/forms/internal/core/domain"
)

type UpsertFormVersionRequest struct {
	Metadata map[string]string `json:"metadata,omitempty"`
	Pages    []PageRequest     `json:"pages" validate:"dive"`
	Rules    []RuleRequest     `json:"rules" validate:"dive"`
}

type FormVersionResponse struct {
	ID            domain.FormVersionID     `json:"id"`
	FormID        domain.FormID            `json:"formId"`
	Version       int                      `json:"version"`
	Status        domain.FormVersionStatus `json:"status"`
	Metadata      map[string]string        `json:"metadata"`
	PublishedByID string                   `json:"publishedById"`
	PublishedAt   time.Time                `json:"publishedAt"`
	RetiredByID   string                   `json:"retiredById"`
	RetiredAt     time.Time                `json:"retiredAt"`
	CreatedAt     time.Time                `json:"createdAt"`
	UpdatedAt     time.Time                `json:"updatedAt"`
	Pages         []*PageResponse          `json:"pages"`
	Rules         []*RuleResponse          `json:"rules"`
}

func FormVersionToResponse(version *domain.FormVersion) *FormVersionResponse {
	if version == nil {
		return nil
	}

	pages := version.GetPages()
	dtos := make([]*PageResponse, 0, len(pages))

	for _, p := range pages {
		dtos = append(dtos, PageToResponse(p))
	}

	rules := RulesToResponse(version.GetRules())

	return &FormVersionResponse{
		ID:            version.ID,
		FormID:        version.FormID,
		Version:       version.Version,
		Status:        version.Status,
		Metadata:      version.Metadata,
		PublishedByID: version.PublishedBy,
		PublishedAt:   version.PublishedAt,
		RetiredByID:   version.RetiredBy,
		RetiredAt:     version.RetiredAt,
		CreatedAt:     version.CreatedAt,
		UpdatedAt:     version.UpdatedAt,
		Pages:         dtos,
		Rules:         rules,
	}
}
