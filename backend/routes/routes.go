package routes

import (
	"business-management-system/config"
	"business-management-system/handlers"
	"business-management-system/middleware"
	"github.com/gofiber/fiber/v2"
)

func Register(app *fiber.App, cfg config.Config, authHandler *handlers.AuthHandler) {
	api := app.Group("/api")

	api.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{"status": "ok"})
	})

	auth := api.Group("/auth")
	auth.Post("/register", authHandler.Register)
	auth.Post("/login", authHandler.Login)
	auth.Get("/me", middleware.AuthRequired(cfg), authHandler.Me)
}
