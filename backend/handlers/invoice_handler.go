package handlers

import (
	"fmt"
	"math"
	"strings"
	"time"

	"business-management-system/models"
	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

type InvoiceHandler struct{ db *gorm.DB }

func NewInvoiceHandler(db *gorm.DB) *InvoiceHandler { return &InvoiceHandler{db: db} }

func round2(v float64) float64 { return math.Round(v*100) / 100 }

// prepare validates the invoice and computes line amounts + totals server-side.
func prepare(inv *models.Invoice) error {
	if inv.BusinessID == 0 {
		return fmt.Errorf("business is required")
	}
	if inv.Type != models.InvoiceSale && inv.Type != models.InvoicePurchase {
		return fmt.Errorf("type must be 'sale' or 'purchase'")
	}
	inv.PartyName = strings.TrimSpace(inv.PartyName)
	inv.Category = strings.TrimSpace(inv.Category)
	if inv.PartyName == "" || inv.Category == "" || inv.IssueDate.IsZero() {
		return fmt.Errorf("party, category and issue date are required")
	}
	if len(inv.Items) == 0 {
		return fmt.Errorf("add at least one line item")
	}
	if inv.GSTPercent < 0 || inv.GSTPercent > 100 {
		return fmt.Errorf("GST must be between 0 and 100")
	}
	var sub float64
	for i := range inv.Items {
		it := &inv.Items[i]
		if strings.TrimSpace(it.Description) == "" || it.Quantity <= 0 || it.Rate < 0 {
			return fmt.Errorf("line %d: description, quantity (>0) and rate are required", i+1)
		}
		it.ID, it.InvoiceID = 0, 0
		it.Amount = round2(it.Quantity * it.Rate)
		sub += it.Amount
	}
	inv.Subtotal = round2(sub)
	inv.Tax = round2(inv.Subtotal * inv.GSTPercent / 100)
	inv.Total = round2(inv.Subtotal + inv.Tax)
	switch inv.Status {
	case "paid", "cancelled", "unpaid":
	default:
		inv.Status = "unpaid"
	}
	if inv.Status == "paid" && inv.PaidOn == nil {
		now := time.Now()
		inv.PaidOn = &now
	}
	if inv.Status != "paid" {
		inv.PaidOn = nil
	}
	return nil
}

// nextNumber builds e.g. SFF/S/2026/0004 (business code / S|P / year / sequence).
func (h *InvoiceHandler) nextNumber(tx *gorm.DB, inv *models.Invoice) (string, error) {
	var b models.Business
	if err := tx.First(&b, inv.BusinessID).Error; err != nil {
		return "", fmt.Errorf("unknown business")
	}
	kind := "S"
	if inv.Type == models.InvoicePurchase {
		kind = "P"
	}
	prefix := fmt.Sprintf("%s/%s/%d/", b.Code, kind, inv.IssueDate.Year())
	var count int64
	tx.Model(&models.Invoice{}).Where("invoice_no LIKE ?", prefix+"%").Count(&count)
	for {
		count++
		no := fmt.Sprintf("%s%04d", prefix, count)
		var n int64
		tx.Model(&models.Invoice{}).Where("invoice_no = ?", no).Count(&n)
		if n == 0 {
			return no, nil
		}
	}
}

func (h *InvoiceHandler) List(c *fiber.Ctx) error {
	q := h.db.Model(&models.Invoice{}).Preload("Business").Order("issue_date DESC, id DESC")
	q = scopeBusiness(c, q, "business_id")
	if t := c.Query("type"); t != "" {
		q = q.Where("type = ?", t)
	}
	if s := c.Query("status"); s != "" {
		q = q.Where("status = ?", s)
	}
	if s := strings.TrimSpace(c.Query("q")); s != "" {
		like := "%" + s + "%"
		q = q.Where("party_name ILIKE ? OR invoice_no ILIKE ?", like, like)
	}
	var list []models.Invoice
	if err := q.Find(&list).Error; err != nil {
		return serverError(c, err)
	}
	return c.JSON(list)
}

func (h *InvoiceHandler) Get(c *fiber.Ctx) error {
	id, err := idParam(c)
	if err != nil {
		return badRequest(c, err.Error())
	}
	var inv models.Invoice
	if err := h.db.Preload("Business").Preload("Items").First(&inv, id).Error; err != nil {
		return serverError(c, err)
	}
	return c.JSON(inv)
}

func (h *InvoiceHandler) Create(c *fiber.Ctx) error {
	var inv models.Invoice
	if err := c.BodyParser(&inv); err != nil {
		return badRequest(c, "invalid request body")
	}
	inv.ID, inv.Business = 0, nil
	if err := prepare(&inv); err != nil {
		return badRequest(c, err.Error())
	}
	err := h.db.Transaction(func(tx *gorm.DB) error {
		if strings.TrimSpace(inv.InvoiceNo) == "" {
			no, err := h.nextNumber(tx, &inv)
			if err != nil {
				return err
			}
			inv.InvoiceNo = no
		}
		return tx.Create(&inv).Error
	})
	if err != nil {
		return badRequest(c, err.Error())
	}
	return c.Status(fiber.StatusCreated).JSON(inv)
}

func (h *InvoiceHandler) Update(c *fiber.Ctx) error {
	id, err := idParam(c)
	if err != nil {
		return badRequest(c, err.Error())
	}
	var existing models.Invoice
	if err := h.db.First(&existing, id).Error; err != nil {
		return serverError(c, err)
	}
	var inv models.Invoice
	if err := c.BodyParser(&inv); err != nil {
		return badRequest(c, "invalid request body")
	}
	inv.ID, inv.Business, inv.CreatedAt = id, nil, existing.CreatedAt
	if strings.TrimSpace(inv.InvoiceNo) == "" {
		inv.InvoiceNo = existing.InvoiceNo
	}
	if err := prepare(&inv); err != nil {
		return badRequest(c, err.Error())
	}
	err = h.db.Transaction(func(tx *gorm.DB) error {
		if err := tx.Where("invoice_id = ?", id).Delete(&models.InvoiceItem{}).Error; err != nil {
			return err
		}
		return tx.Session(&gorm.Session{FullSaveAssociations: true}).Save(&inv).Error
	})
	if err != nil {
		return badRequest(c, err.Error())
	}
	return c.JSON(inv)
}

// SetStatus lets the UI mark an invoice paid / unpaid / cancelled without resending items.
func (h *InvoiceHandler) SetStatus(c *fiber.Ctx) error {
	id, err := idParam(c)
	if err != nil {
		return badRequest(c, err.Error())
	}
	var body struct {
		Status string `json:"status"`
	}
	if err := c.BodyParser(&body); err != nil || (body.Status != "paid" && body.Status != "unpaid" && body.Status != "cancelled") {
		return badRequest(c, "status must be paid, unpaid or cancelled")
	}
	updates := map[string]any{"status": body.Status, "paid_on": nil}
	if body.Status == "paid" {
		updates["paid_on"] = time.Now()
	}
	res := h.db.Model(&models.Invoice{}).Where("id = ?", id).Updates(updates)
	if res.Error != nil {
		return serverError(c, res.Error)
	}
	if res.RowsAffected == 0 {
		return serverError(c, gorm.ErrRecordNotFound)
	}
	return c.JSON(fiber.Map{"ok": true})
}

func (h *InvoiceHandler) Delete(c *fiber.Ctx) error {
	id, err := idParam(c)
	if err != nil {
		return badRequest(c, err.Error())
	}
	if err := h.db.Delete(&models.Invoice{}, id).Error; err != nil {
		return serverError(c, err)
	}
	return c.SendStatus(fiber.StatusNoContent)
}
