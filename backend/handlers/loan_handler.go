package handlers

import (
	"strings"

	"business-management-system/models"
	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

type LoanHandler struct{ db *gorm.DB }

func NewLoanHandler(db *gorm.DB) *LoanHandler { return &LoanHandler{db: db} }

// loanView adds computed balances to a loan for the UI.
type loanView struct {
	models.Loan
	PrincipalPaid float64 `json:"principal_paid"`
	InterestPaid  float64 `json:"interest_paid"`
	Outstanding   float64 `json:"outstanding"`
}

func toView(l models.Loan) loanView {
	v := loanView{Loan: l}
	for _, p := range l.Payments {
		v.PrincipalPaid += p.PrincipalPaid
		v.InterestPaid += p.InterestPaid
	}
	v.Outstanding = round2(l.Principal - v.PrincipalPaid)
	return v
}

func validateLoan(l *models.Loan) string {
	l.Lender, l.LoanType = strings.TrimSpace(l.Lender), strings.TrimSpace(l.LoanType)
	switch {
	case l.Lender == "" || l.LoanType == "":
		return "lender and loan type are required"
	case l.Principal <= 0:
		return "principal must be greater than 0"
	case l.InterestRate < 0 || l.InterestRate > 100:
		return "interest rate must be between 0 and 100"
	case l.StartDate.IsZero():
		return "start date is required"
	}
	if l.BusinessID != nil && *l.BusinessID == 0 {
		l.BusinessID = nil
	}
	if l.Status != "closed" {
		l.Status = "active"
	}
	return ""
}

func (h *LoanHandler) List(c *fiber.Ctx) error {
	q := scopeBusiness(c, h.db.Preload("Business").Preload("Payments").Order("start_date DESC, id DESC"), "business_id")
	var list []models.Loan
	if err := q.Find(&list).Error; err != nil {
		return serverError(c, err)
	}
	out := make([]loanView, 0, len(list))
	for _, l := range list {
		out = append(out, toView(l))
	}
	return c.JSON(out)
}

func (h *LoanHandler) Get(c *fiber.Ctx) error {
	id, err := idParam(c)
	if err != nil {
		return badRequest(c, err.Error())
	}
	var l models.Loan
	if err := h.db.Preload("Business").Preload("Payments", func(db *gorm.DB) *gorm.DB { return db.Order("paid_on DESC, id DESC") }).First(&l, id).Error; err != nil {
		return serverError(c, err)
	}
	return c.JSON(toView(l))
}

func (h *LoanHandler) Create(c *fiber.Ctx) error {
	var l models.Loan
	if err := c.BodyParser(&l); err != nil {
		return badRequest(c, "invalid request body")
	}
	l.ID, l.Business, l.Payments = 0, nil, nil
	if msg := validateLoan(&l); msg != "" {
		return badRequest(c, msg)
	}
	if err := h.db.Create(&l).Error; err != nil {
		return serverError(c, err)
	}
	return c.Status(fiber.StatusCreated).JSON(l)
}

func (h *LoanHandler) Update(c *fiber.Ctx) error {
	id, err := idParam(c)
	if err != nil {
		return badRequest(c, err.Error())
	}
	var existing models.Loan
	if err := h.db.First(&existing, id).Error; err != nil {
		return serverError(c, err)
	}
	var l models.Loan
	if err := c.BodyParser(&l); err != nil {
		return badRequest(c, "invalid request body")
	}
	l.ID, l.Business, l.Payments, l.CreatedAt = id, nil, nil, existing.CreatedAt
	if msg := validateLoan(&l); msg != "" {
		return badRequest(c, msg)
	}
	if err := h.db.Omit("Payments").Save(&l).Error; err != nil {
		return serverError(c, err)
	}
	return c.JSON(l)
}

func (h *LoanHandler) Delete(c *fiber.Ctx) error {
	id, err := idParam(c)
	if err != nil {
		return badRequest(c, err.Error())
	}
	if err := h.db.Delete(&models.Loan{}, id).Error; err != nil {
		return serverError(c, err)
	}
	return c.SendStatus(fiber.StatusNoContent)
}

func (h *LoanHandler) AddPayment(c *fiber.Ctx) error {
	id, err := idParam(c)
	if err != nil {
		return badRequest(c, err.Error())
	}
	var l models.Loan
	if err := h.db.Preload("Payments").First(&l, id).Error; err != nil {
		return serverError(c, err)
	}
	var p models.LoanPayment
	if err := c.BodyParser(&p); err != nil {
		return badRequest(c, "invalid request body")
	}
	p.ID, p.LoanID = 0, id
	if p.PaidOn.IsZero() || p.PrincipalPaid < 0 || p.InterestPaid < 0 || p.PrincipalPaid+p.InterestPaid <= 0 {
		return badRequest(c, "date and a positive principal or interest amount are required")
	}
	if toView(l).Outstanding-p.PrincipalPaid < -0.005 {
		return badRequest(c, "principal paid exceeds outstanding balance")
	}
	if err := h.db.Create(&p).Error; err != nil {
		return serverError(c, err)
	}
	l.Payments = append(l.Payments, p)
	if toView(l).Outstanding <= 0.005 { // fully repaid -> close automatically
		h.db.Model(&l).Update("status", "closed")
	}
	return c.Status(fiber.StatusCreated).JSON(p)
}

func (h *LoanHandler) DeletePayment(c *fiber.Ctx) error {
	id, err := idParam(c)
	if err != nil {
		return badRequest(c, err.Error())
	}
	var p models.LoanPayment
	if err := h.db.Where("id = ? AND loan_id = ?", c.Params("pid"), id).First(&p).Error; err != nil {
		return serverError(c, err)
	}
	if err := h.db.Delete(&p).Error; err != nil {
		return serverError(c, err)
	}
	h.db.Model(&models.Loan{}).Where("id = ?", id).Update("status", "active") // balance reopened
	return c.SendStatus(fiber.StatusNoContent)
}
