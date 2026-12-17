package handlers

import (
	"crypto/rand"
	"encoding/hex"
	"mime"
	"os"
	"path/filepath"
	"strings"
	"time"

	"business-management-system/models"
	"github.com/gofiber/fiber/v2"
	"gorm.io/gorm"
)

type DocumentHandler struct {
	db        *gorm.DB
	uploadDir string
}

func NewDocumentHandler(db *gorm.DB, uploadDir string) *DocumentHandler {
	_ = os.MkdirAll(uploadDir, 0o750)
	return &DocumentHandler{db: db, uploadDir: uploadDir}
}

// Only these types may be uploaded; anything else is rejected.
var allowedExt = map[string]bool{
	".pdf": true, ".png": true, ".jpg": true, ".jpeg": true, ".webp": true,
	".doc": true, ".docx": true, ".xls": true, ".xlsx": true, ".csv": true, ".txt": true,
}

func (h *DocumentHandler) List(c *fiber.Ctx) error {
	q := scopeBusiness(c, h.db.Preload("Business").Order("created_at DESC"), "business_id")
	if cat := c.Query("category"); cat != "" {
		q = q.Where("category = ?", cat)
	}
	if s := strings.TrimSpace(c.Query("q")); s != "" {
		q = q.Where("title ILIKE ? OR file_name ILIKE ?", "%"+s+"%", "%"+s+"%")
	}
	var list []models.Document
	if err := q.Find(&list).Error; err != nil {
		return serverError(c, err)
	}
	return c.JSON(list)
}

// Upload expects multipart/form-data: file, title, category, business_id?, expiry_date?, notes?
func (h *DocumentHandler) Upload(c *fiber.Ctx) error {
	fh, err := c.FormFile("file")
	if err != nil {
		return badRequest(c, "file is required")
	}
	ext := strings.ToLower(filepath.Ext(fh.Filename))
	if !allowedExt[ext] {
		return badRequest(c, "file type not allowed (PDF, images, Word, Excel, CSV, TXT)")
	}
	title := strings.TrimSpace(c.FormValue("title"))
	category := strings.TrimSpace(c.FormValue("category"))
	if title == "" {
		title = strings.TrimSuffix(filepath.Base(fh.Filename), ext)
	}
	if category == "" {
		category = "Other"
	}
	doc := models.Document{
		Title: title, Category: category, FileName: filepath.Base(fh.Filename),
		SizeBytes: fh.Size, Notes: c.FormValue("notes"),
		MimeType: mime.TypeByExtension(ext),
	}
	if uid, ok := c.Locals("userID").(uint); ok {
		doc.UploadedBy = uid
	}
	if b := c.FormValue("business_id"); b != "" && b != "0" {
		var biz models.Business
		if err := h.db.First(&biz, b).Error; err != nil {
			return badRequest(c, "unknown business")
		}
		doc.BusinessID = &biz.ID
	}
	if e := c.FormValue("expiry_date"); e != "" {
		t, err := time.Parse("2006-01-02", e)
		if err != nil {
			return badRequest(c, "expiry_date must be YYYY-MM-DD")
		}
		doc.ExpiryDate = &t
	}
	rnd := make([]byte, 16)
	_, _ = rand.Read(rnd)
	doc.StoredName = hex.EncodeToString(rnd) + ext // random name: user-supplied names never touch the filesystem
	if err := c.SaveFile(fh, filepath.Join(h.uploadDir, doc.StoredName)); err != nil {
		return serverError(c, err)
	}
	if err := h.db.Create(&doc).Error; err != nil {
		_ = os.Remove(filepath.Join(h.uploadDir, doc.StoredName))
		return serverError(c, err)
	}
	return c.Status(fiber.StatusCreated).JSON(doc)
}

func (h *DocumentHandler) Download(c *fiber.Ctx) error {
	id, err := idParam(c)
	if err != nil {
		return badRequest(c, err.Error())
	}
	var d models.Document
	if err := h.db.First(&d, id).Error; err != nil {
		return serverError(c, err)
	}
	return c.Download(filepath.Join(h.uploadDir, d.StoredName), d.FileName)
}

func (h *DocumentHandler) Delete(c *fiber.Ctx) error {
	id, err := idParam(c)
	if err != nil {
		return badRequest(c, err.Error())
	}
	var d models.Document
	if err := h.db.First(&d, id).Error; err != nil {
		return serverError(c, err)
	}
	if err := h.db.Delete(&d).Error; err != nil {
		return serverError(c, err)
	}
	_ = os.Remove(filepath.Join(h.uploadDir, d.StoredName))
	return c.SendStatus(fiber.StatusNoContent)
}
