package handlers

import (
	"strings"

	"business-management-system/models"
	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

type SchemeHandler struct{ db *gorm.DB }

func NewSchemeHandler(db *gorm.DB) *SchemeHandler { return &SchemeHandler{db: db} }

type schemeView struct {
	models.GovtScheme
	AmountReceived float64 `json:"amount_received"`
	Pending        float64 `json:"pending"`
}

func toSchemeView(s models.GovtScheme) schemeView {
	v := schemeView{GovtScheme: s}
	for _, r := range s.Receipts {
		v.AmountReceived += r.Amount
	}
	if s.Status != "rejected" {
		v.Pending = round2(s.AmountSanctioned - v.AmountReceived)
		if v.Pending < 0 {
			v.Pending = 0
		}
	}
	return v
}

func validateScheme(s *models.GovtScheme) string {
	s.Name, s.SchemeType = strings.TrimSpace(s.Name), strings.TrimSpace(s.SchemeType)
	if s.Name == "" || s.SchemeType == "" {
		return "scheme name and type are required"
	}
	if s.AmountSanctioned < 0 {
		return "sanctioned amount cannot be negative"
	}
	if s.BusinessID != nil && *s.BusinessID == 0 {
		s.BusinessID = nil
	}
	switch s.Status {
	case "applied", "sanctioned", "received", "rejected":
	default:
		s.Status = "applied"
	}
	return ""
}

func (h *SchemeHandler) List(c *fiber.Ctx) error {
	q := scopeBusiness(c, h.db.Preload("Business").Preload("Receipts", func(db *gorm.DB) *gorm.DB { return db.Order("received_on DESC, id DESC") }).Order("id DESC"), "business_id")
	var list []models.GovtScheme
	if err := q.Find(&list).Error; err != nil {
		return serverError(c, err)
	}
	out := make([]schemeView, 0, len(list))
	for _, s := range list {
		out = append(out, toSchemeView(s))
	}
	return c.JSON(out)
}

func (h *SchemeHandler) Create(c *fiber.Ctx) error {
	var s models.GovtScheme
	if err := c.BodyParser(&s); err != nil {
		return badRequest(c, "invalid request body")
	}
	s.ID, s.Business, s.Receipts = 0, nil, nil
	if msg := validateScheme(&s); msg != "" {
		return badRequest(c, msg)
	}
	if err := h.db.Create(&s).Error; err != nil {
		return serverError(c, err)
	}
	return c.Status(fiber.StatusCreated).JSON(s)
}

func (h *SchemeHandler) Update(c *fiber.Ctx) error {
	id, err := idParam(c)
	if err != nil {
		return badRequest(c, err.Error())
	}
	var existing models.GovtScheme
	if err := h.db.First(&existing, id).Error; err != nil {
		return serverError(c, err)
	}
	var s models.GovtScheme
	if err := c.BodyParser(&s); err != nil {
		return badRequest(c, "invalid request body")
	}
	s.ID, s.Business, s.Receipts, s.CreatedAt = id, nil, nil, existing.CreatedAt
	if msg := validateScheme(&s); msg != "" {
		return badRequest(c, msg)
	}
	if err := h.db.Omit("Receipts").Save(&s).Error; err != nil {
		return serverError(c, err)
	}
	return c.JSON(s)
}

func (h *SchemeHandler) Delete(c *fiber.Ctx) error {
	id, err := idParam(c)
	if err != nil {
		return badRequest(c, err.Error())
	}
	if err := h.db.Delete(&models.GovtScheme{}, id).Error; err != nil {
		return serverError(c, err)
	}
	return c.SendStatus(fiber.StatusNoContent)
}

func (h *SchemeHandler) AddReceipt(c *fiber.Ctx) error {
	id, err := idParam(c)
	if err != nil {
		return badRequest(c, err.Error())
	}
	var s models.GovtScheme
	if err := h.db.First(&s, id).Error; err != nil {
		return serverError(c, err)
	}
	var r models.SchemeReceipt
	if err := c.BodyParser(&r); err != nil {
		return badRequest(c, "invalid request body")
	}
	r.ID, r.SchemeID = 0, id
	if r.ReceivedOn.IsZero() || r.Amount <= 0 {
		return badRequest(c, "date and a positive amount are required")
	}
	if err := h.db.Create(&r).Error; err != nil {
		return serverError(c, err)
	}
	// keep status in step with money received
	var received float64
	h.db.Model(&models.SchemeReceipt{}).Where("scheme_id = ?", id).Select("COALESCE(SUM(amount),0)").Scan(&received)
	if s.Status != "rejected" && s.AmountSanctioned > 0 && received >= s.AmountSanctioned {
		h.db.Model(&s).Update("status", "received")
	}
	return c.Status(fiber.StatusCreated).JSON(r)
}

func (h *SchemeHandler) DeleteReceipt(c *fiber.Ctx) error {
	id, err := idParam(c)
	if err != nil {
		return badRequest(c, err.Error())
	}
	res := h.db.Where("id = ? AND scheme_id = ?", c.Params("rid"), id).Delete(&models.SchemeReceipt{})
	if res.Error != nil {
		return serverError(c, res.Error)
	}
	return c.SendStatus(fiber.StatusNoContent)
}
