package handlers

import (
	"errors"
	"strconv"

	"business-management-system/services"
	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

func badRequest(c *fiber.Ctx, msg string) error {
	return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": msg})
}

func serverError(c *fiber.Ctx, err error) error {
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "not found"})
	}
	return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
}

func idParam(c *fiber.Ctx) (uint, error) {
	n, err := strconv.ParseUint(c.Params("id"), 10, 32)
	if err != nil || n == 0 {
		return 0, errors.New("invalid id")
	}
	return uint(n), nil
}

// businessQuery reads ?business_id= (0 when absent).
func businessQuery(c *fiber.Ctx) uint {
	n, _ := strconv.ParseUint(c.Query("business_id"), 10, 32)
	return uint(n)
}

func reportFilter(c *fiber.Ctx) services.Filter {
	return services.Filter{BusinessID: businessQuery(c), From: c.Query("from"), To: c.Query("to")}
}

// scopeBusiness adds a business filter to q when ?business_id is present.
func scopeBusiness(c *fiber.Ctx, q *gorm.DB, col string) *gorm.DB {
	if id := businessQuery(c); id > 0 {
		return q.Where(col+" = ?", id)
	}
	return q
}
