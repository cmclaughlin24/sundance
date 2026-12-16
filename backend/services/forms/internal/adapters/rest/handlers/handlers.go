package handlers

import (
	"errors"
	"net/http"

	"sundance/backend/pkg/common/httputil"
	"sundance/backend/services/forms/internal/core"
	"sundance/backend/services/forms/internal/core/domain"
	"sundance/backend/services/forms/internal/core/processors"
	"sundance/backend/services/forms/internal/core/services"
	"sundance/backend/services/forms/internal/core/strategies"
)

type result[T any] struct {
	data T
	err  error
}

type Handlers struct {
	app *core.Application
}

func NewHandlers(app *core.Application) *Handlers {
	return &Handlers{
		app: app,
	}
}

// @summary		Check the status of the application and it's dependencies.
// @tags		Health
// @accept		json
// @produce		json
// @success		200
// @failure		500
// @Router		/health [get]
func (h *Handlers) Health(w http.ResponseWriter, _ *http.Request) {
	w.WriteHeader(http.StatusOK)
}

func (h *Handlers) sendErrorResponse(w http.ResponseWriter, err error) {
	switch {
	case isBadRequest(err):
		httputil.SendJSONResponse(w, http.StatusBadRequest, httputil.APIErrorResponse{
			Message:    "Bad Request",
			Error:      err.Error(),
			StatusCode: http.StatusBadRequest,
		})
	default:
		httputil.SendErrorResponse(w, err)
	}
}

func isBadRequest(err error) bool {
	return errors.Is(err, domain.ErrVersionLocked) ||
		errors.Is(err, domain.ErrInvalidVersion) ||
		errors.Is(err, domain.ErrInvalidVersionStatus) ||
		errors.Is(err, domain.ErrDuplicateVersion) ||
		errors.Is(err, domain.ErrInvalidVersionRule) ||
		errors.Is(err, domain.ErrInvalidPosition) ||
		errors.Is(err, domain.ErrDuplicatePosition) ||
		errors.Is(err, domain.ErrInvalidRuleType) ||
		errors.Is(err, domain.ErrDuplicateRuleType) ||
		errors.Is(err, domain.ErrPublishedByRequired) ||
		errors.Is(err, domain.ErrRetiredByRequired) ||
		errors.Is(err, domain.ErrInvalidElementType) ||
		errors.Is(err, domain.ErrInvalidElementAttributes) ||
		errors.Is(err, domain.ErrInvalidForm) ||
		errors.Is(err, domain.ErrFormHasActiveVersion) ||
		errors.Is(err, domain.ErrInvalidPage) ||
		errors.Is(err, domain.ErrInvalidSection) ||
		errors.Is(err, domain.ErrInvalidExprOperator) ||
		errors.Is(err, domain.ErrInvalidJoinOperator) ||
		errors.Is(err, domain.ErrDuplicateItemIndex) ||
		errors.Is(err, domain.ErrDuplicateSection) ||
		errors.Is(err, domain.ErrMixedItemIndex) ||
		errors.Is(err, domain.ErrSectionInstanceCount) ||
		errors.Is(err, domain.ErrInvalidInteraction) ||
		errors.Is(err, domain.ErrInvalidInteractionTrigger) ||
		errors.Is(err, domain.ErrInvalidActionType) ||
		errors.Is(err, domain.ErrInvalidActionAttributes) ||
		errors.Is(err, domain.ErrInvalidValueSource) ||
		errors.Is(err, domain.ErrInvalidValueSourceType) ||
		errors.Is(err, domain.ErrUnsupportedValueSourceType) ||
		errors.Is(err, processors.ErrSubmissionFormMismatch) ||
		errors.Is(err, processors.ErrUnknownSection) ||
		errors.Is(err, processors.ErrUnknownElement) ||
		errors.Is(err, services.ErrDuplicateFormKey) ||
		errors.Is(err, services.ErrInvalidReferenceKey) ||
		errors.Is(err, processors.ErrMissingCollectionIndex) ||
		errors.Is(err, processors.ErrCollectionDepthMismatch) ||
		errors.Is(err, processors.ErrUnsupportedCollectionDepth) ||
		errors.Is(err, strategies.ErrElementRequired) ||
		errors.Is(err, strategies.ErrElementValidation) ||
		errors.Is(err, errSubmissionStatus)
}
