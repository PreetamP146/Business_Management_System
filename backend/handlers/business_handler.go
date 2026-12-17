package handlers

import (
	"business-management-system/models"
	"business-management-system/services"
	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

type BusinessHandler struct {
	db      *gorm.DB
	reports *services.ReportService
}

func NewBusinessHandler(db *gorm.DB, r *services.ReportService) *BusinessHandler {
	return &BusinessHandler{db: db, reports: r}
}

func (h *BusinessHandler) List(c *fiber.Ctx) error {
	var list []models.Business
	if err := h.db.Order("id").Find(&list).Error; err != nil {
		return serverError(c, err)
	}
	return c.JSON(list)
}

func (h *BusinessHandler) Dashboard(c *fiber.Ctx) error {
	d, err := h.reports.Dashboard(reportFilter(c))
	if err != nil {
		return serverError(c, err)
	}
	return c.JSON(d)
}

func (h *BusinessHandler) PnL(c *fiber.Ctx) error {
	p, err := h.reports.ProfitAndLoss(reportFilter(c))
	if err != nil {
		return serverError(c, err)
	}
	return c.JSON(p)
}
