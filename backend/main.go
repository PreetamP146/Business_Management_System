package main

import (
	"log"
	"time"

	"business-management-system/config"
	"business-management-system/handlers"
	"business-management-system/models"
	"business-management-system/routes"
	"business-management-system/services"
	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
)

func main() {
	cfg := config.LoadConfig()
	db := config.ConnectDatabase(cfg)

	if err := db.AutoMigrate(
		&models.User{}, &models.Business{}, &models.Invoice{}, &models.InvoiceItem{},
		&models.Investment{}, &models.Loan{}, &models.LoanPayment{},
		&models.GovtScheme{}, &models.SchemeReceipt{}, &models.Document{},
	); err != nil {
		log.Fatalf("Failed to migrate database: %v", err)
	}

	authService := services.NewAuthService(db, cfg)
	if err := authService.SeedDefaultUser(); err != nil {
		log.Printf("Warning: failed to seed default user: %v", err)
	}

	if err := services.SeedBusinesses(db); err != nil {
		log.Fatalf("Failed to seed businesses: %v", err)
	}
	if cfg.SeedSampleData {
		if err := services.SeedSample(db, time.Now()); err != nil {
			log.Printf("Warning: failed to seed sample data: %v", err)
		}
	}

	reports := services.NewReportService(db)

	app := fiber.New(fiber.Config{
		AppName:   "Maharana Group BMS API",
		BodyLimit: 20 * 1024 * 1024, // document uploads
	})

	app.Use(logger.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins: cfg.CORSAllowOrigins,
		AllowHeaders: "Origin, Content-Type, Accept, Authorization",
		AllowMethods: "GET, POST, PUT, PATCH, DELETE, OPTIONS",
	}))

	routes.Register(app, cfg, routes.Handlers{
		Auth:       handlers.NewAuthHandler(authService),
		Business:   handlers.NewBusinessHandler(db, reports),
		Invoice:    handlers.NewInvoiceHandler(db),
		Investment: handlers.NewInvestmentHandler(db),
		Loan:       handlers.NewLoanHandler(db),
		Scheme:     handlers.NewSchemeHandler(db),
		Document:   handlers.NewDocumentHandler(db, cfg.UploadDir),
	})

	log.Printf("Starting server on port %s", cfg.Port)
	log.Fatal(app.Listen(":" + cfg.Port))
}
