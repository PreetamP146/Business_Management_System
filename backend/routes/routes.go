package routes

import (
	"business-management-system/config"
	"business-management-system/handlers"
	"business-management-system/middleware"
	"github.com/gofiber/fiber/v2"
)

type Handlers struct {
	Auth       *handlers.AuthHandler
	Business   *handlers.BusinessHandler
	Invoice    *handlers.InvoiceHandler
	Investment *handlers.InvestmentHandler
	Loan       *handlers.LoanHandler
	Scheme     *handlers.SchemeHandler
	Document   *handlers.DocumentHandler
}

func Register(app *fiber.App, cfg config.Config, h Handlers) {
	api := app.Group("/api")

	api.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"status": "ok"})
	})

	auth := api.Group("/auth")
	auth.Post("/login", h.Auth.Login)
	auth.Get("/me", middleware.AuthRequired(cfg), h.Auth.Me)
	// Registration is owner-only: new users can only be created by a signed-in user.
	auth.Post("/register", middleware.AuthRequired(cfg), h.Auth.Register)

	// Everything below requires a valid token.
	p := api.Group("", middleware.AuthRequired(cfg))

	p.Get("/businesses", h.Business.List)
	p.Get("/dashboard", h.Business.Dashboard)
	p.Get("/pnl", h.Business.PnL)

	inv := p.Group("/invoices")
	inv.Get("/", h.Invoice.List)
	inv.Post("/", h.Invoice.Create)
	inv.Get("/:id", h.Invoice.Get)
	inv.Put("/:id", h.Invoice.Update)
	inv.Patch("/:id/status", h.Invoice.SetStatus)
	inv.Delete("/:id", h.Invoice.Delete)

	ivm := p.Group("/investments")
	ivm.Get("/", h.Investment.List)
	ivm.Post("/", h.Investment.Create)
	ivm.Put("/:id", h.Investment.Update)
	ivm.Delete("/:id", h.Investment.Delete)

	loans := p.Group("/loans")
	loans.Get("/", h.Loan.List)
	loans.Post("/", h.Loan.Create)
	loans.Get("/:id", h.Loan.Get)
	loans.Put("/:id", h.Loan.Update)
	loans.Delete("/:id", h.Loan.Delete)
	loans.Post("/:id/payments", h.Loan.AddPayment)
	loans.Delete("/:id/payments/:pid", h.Loan.DeletePayment)

	sch := p.Group("/schemes")
	sch.Get("/", h.Scheme.List)
	sch.Post("/", h.Scheme.Create)
	sch.Put("/:id", h.Scheme.Update)
	sch.Delete("/:id", h.Scheme.Delete)
	sch.Post("/:id/receipts", h.Scheme.AddReceipt)
	sch.Delete("/:id/receipts/:rid", h.Scheme.DeleteReceipt)

	docs := p.Group("/documents")
	docs.Get("/", h.Document.List)
	docs.Post("/", h.Document.Upload)
	docs.Get("/:id/download", h.Document.Download)
	docs.Delete("/:id", h.Document.Delete)
}
