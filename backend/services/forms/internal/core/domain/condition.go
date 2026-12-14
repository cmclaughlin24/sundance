package domain

import (
	"errors"
)

var (
	ErrInvalidCondition = errors.New("invalid condition")
)

type Condition struct {
	expressions PositionElements[*RuleExpression]
}

func (c *Condition) GetExpressions() PositionElements[*RuleExpression] {
	return c.expressions
}

func (c *Condition) AddExpressions(expressions ...*RuleExpression) error {
	if c == nil {
		return ErrInvalidCondition
	}

	return c.expressions.add(expressions...)
}
