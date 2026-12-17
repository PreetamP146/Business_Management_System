package services

import (
	"fmt"
	"math/rand"
	"time"

	"business-management-system/models"
	"gorm.io/gorm"
)

// SeedBusinesses makes sure the four Maharana Group businesses exist.
func SeedBusinesses(db *gorm.DB) error {
	list := []models.Business{
		{Code: "SFF", Name: "Sarada Fish Farm", Kind: "fish_farm", Tagline: "Pond-fresh rohu, catla & more"},
		{Code: "SCF", Name: "Sarada Chicken Farm", Kind: "chicken_farm", Tagline: "Broilers & layers"},
		{Code: "RRM", Name: "Raghunath Rice Mill", Kind: "rice_mill", Tagline: "Milling paddy into quality rice"},
		{Code: "RTR", Name: "Raghunath Tractors", Kind: "tractors", Tagline: "Tractor sales, rentals & service"},
	}
	for _, b := range list {
		if err := db.Where("code = ?", b.Code).FirstOrCreate(&b).Error; err != nil {
			return err
		}
	}
	return nil
}

type flow struct {
	cat   string
	party string
	unit  string
	base  float64 // typical monthly amount, INR
	sale  bool
}

var sampleFlows = map[string][]flow{
	"SFF": {
		{"Fish Sales", "City Fish Market", "kg", 210000, true},
		{"Fingerling Sales", "Local Farmers", "pcs", 40000, true},
		{"Feed", "Aqua Feeds Pvt Ltd", "bag", 95000, false},
		{"Labour", "Farm Workers", "month", 30000, false},
		{"Medicine & Lime", "Aqua Care Supplies", "unit", 12000, false},
	},
	"SCF": {
		{"Broiler Sales", "City Poultry Traders", "kg", 260000, true},
		{"Egg Sales", "Sweet Home Stores", "tray", 55000, true},
		{"Feed", "Suguna Feeds", "bag", 150000, false},
		{"Chicks", "Hatchery Direct", "pcs", 60000, false},
		{"Vaccines & Medicine", "Vet Pharma", "unit", 14000, false},
	},
	"RRM": {
		{"Rice Sales", "Regional Grain Traders", "quintal", 520000, true},
		{"Bran & By-products", "Cattle Feed Co", "quintal", 45000, true},
		{"Paddy Purchase", "Local Farmers", "quintal", 380000, false},
		{"Electricity", "State Power Utility", "month", 38000, false},
		{"Labour", "Mill Workers", "month", 55000, false},
	},
	"RTR": {
		{"Tractor Sales", "Farmers", "unit", 380000, true},
		{"Rental & Service", "Local Farmers", "hour", 90000, true},
		{"Spare Parts", "Mahindra Parts Depot", "lot", 150000, false},
		{"Fuel", "HP Petrol Pump", "litre", 45000, false},
		{"Staff Salary", "Staff", "month", 40000, false},
	},
}

// SeedSample fills an empty database with realistic demo data (Jan..current month of the current year).
// It is skipped when any invoice already exists, so it never touches real data.
func SeedSample(db *gorm.DB, now time.Time) error {
	var n int64
	db.Model(&models.Invoice{}).Count(&n)
	if n > 0 {
		return nil
	}
	rng := rand.New(rand.NewSource(42))
	var businesses []models.Business
	if err := db.Order("id").Find(&businesses).Error; err != nil {
		return err
	}
	seq := map[string]int{}
	for _, b := range businesses {
		for m := 1; m <= int(now.Month()); m++ {
			for _, f := range sampleFlows[b.Code] {
				season := 0.8 + rng.Float64()*0.45
				sub := float64(int(f.base*season/100)) * 100
				day := 3 + rng.Intn(22)
				if m == int(now.Month()) && day > now.Day() {
					day = 1 + rng.Intn(now.Day())
				}
				issue := time.Date(now.Year(), time.Month(m), day, 0, 0, 0, 0, time.UTC)
				if issue.After(now) {
					issue = now
				}
				kind, party := "P", f.party
				typ := models.InvoicePurchase
				if f.sale {
					kind, typ = "S", models.InvoiceSale
				}
				gst := 0.0
				if f.cat == "Tractor Sales" || f.cat == "Spare Parts" || f.cat == "Rental & Service" {
					gst = 12
				}
				qty := float64(10 + rng.Intn(90))
				rate := float64(int(sub/qty*100)) / 100
				amt := round2(qty * rate)
				tax := round2(amt * gst / 100)
				key := fmt.Sprintf("%s/%s/%d/", b.Code, kind, now.Year())
				seq[key]++
				inv := models.Invoice{
					BusinessID: b.ID, Type: typ, InvoiceNo: fmt.Sprintf("%s%04d", key, seq[key]),
					PartyName: party, Category: f.cat, IssueDate: issue, GSTPercent: gst,
					Subtotal: amt, Tax: tax, Total: round2(amt + tax), Status: "paid", PaidOn: &issue,
					Items: []models.InvoiceItem{{Description: f.cat, Quantity: qty, Unit: f.unit, Rate: rate, Amount: amt}},
				}
				// most recent month stays unpaid so receivables / payables show up
				if m >= int(now.Month())-0 && rng.Intn(3) > 0 {
					inv.Status, inv.PaidOn = "unpaid", nil
					due := issue.AddDate(0, 0, 30)
					inv.DueDate = &due
				}
				if err := db.Create(&inv).Error; err != nil {
					return err
				}
			}
		}
	}

	byCode := map[string]uint{}
	for _, b := range businesses {
		byCode[b.Code] = b.ID
	}
	y := now.Year()
	d := func(yr, mo, day int) time.Time { return time.Date(yr, time.Month(mo), day, 0, 0, 0, 0, time.UTC) }

	invs := []models.Investment{
		{BusinessID: byCode["SFF"], Title: "Pond excavation & lining (6 ponds)", Category: "Land & Civil", Amount: 1800000, InvestedOn: d(y-1, 11, 10), Source: "Own funds"},
		{BusinessID: byCode["SFF"], Title: "Aerators & pumps", Category: "Equipment", Amount: 420000, InvestedOn: d(y, 1, 15), Source: "Loan"},
		{BusinessID: byCode["SCF"], Title: "Poultry shed construction", Category: "Building", Amount: 1500000, InvestedOn: d(y-1, 12, 5), Source: "Loan"},
		{BusinessID: byCode["SCF"], Title: "Cages & feeding lines", Category: "Equipment", Amount: 380000, InvestedOn: d(y, 2, 20), Source: "Own funds"},
		{BusinessID: byCode["RRM"], Title: "Rice mill machinery (huller + polisher)", Category: "Equipment", Amount: 3200000, InvestedOn: d(y-1, 10, 1), Source: "Govt scheme"},
		{BusinessID: byCode["RRM"], Title: "Godown extension", Category: "Building", Amount: 900000, InvestedOn: d(y, 3, 12), Source: "Own funds"},
		{BusinessID: byCode["RTR"], Title: "Showroom & workshop setup", Category: "Building", Amount: 1400000, InvestedOn: d(y-1, 9, 15), Source: "Own funds"},
		{BusinessID: byCode["RTR"], Title: "Rental tractor fleet (2 units)", Category: "Equipment", Amount: 1600000, InvestedOn: d(y, 4, 8), Source: "Loan"},
		{BusinessID: byCode["RTR"], Title: "Opening spare-parts stock", Category: "Working Capital", Amount: 500000, InvestedOn: d(y, 4, 20), Source: "Own funds"},
	}
	if err := db.Create(&invs).Error; err != nil {
		return err
	}

	sff, rtr, scf := byCode["SFF"], byCode["RTR"], byCode["SCF"]
	loans := []models.Loan{
		{BusinessID: &scf, Lender: "State Bank of India", LoanType: "Term loan", Principal: 1200000, InterestRate: 9.25, TenureMonths: 84, EMI: 19300, StartDate: d(y-1, 12, 15), Status: "active",
			Payments: []models.LoanPayment{
				{PaidOn: d(y, 1, 15), PrincipalPaid: 10200, InterestPaid: 9100}, {PaidOn: d(y, 2, 15), PrincipalPaid: 10300, InterestPaid: 9000},
				{PaidOn: d(y, 3, 15), PrincipalPaid: 10400, InterestPaid: 8900}, {PaidOn: d(y, 4, 15), PrincipalPaid: 10500, InterestPaid: 8800}}},
		{BusinessID: &rtr, Lender: "HDFC Bank", LoanType: "Equipment loan", Principal: 1000000, InterestRate: 10.5, TenureMonths: 60, EMI: 21500, StartDate: d(y, 4, 10), Status: "active",
			Payments: []models.LoanPayment{
				{PaidOn: d(y, 5, 10), PrincipalPaid: 12800, InterestPaid: 8700}, {PaidOn: d(y, 6, 10), PrincipalPaid: 12900, InterestPaid: 8600}}},
		{BusinessID: &sff, Lender: "Regional Gramin Bank", LoanType: "Kisan Credit Card", Principal: 300000, InterestRate: 7, TenureMonths: 12, EMI: 0, StartDate: d(y, 1, 20), Status: "active",
			Payments: []models.LoanPayment{{PaidOn: d(y, 6, 30), PrincipalPaid: 100000, InterestPaid: 7000, Notes: "Part repayment after harvest"}}},
	}
	if err := db.Create(&loans).Error; err != nil {
		return err
	}

	rrm := byCode["RRM"]
	ap1, ap2 := d(y-1, 6, 12), d(y, 2, 3)
	schemes := []models.GovtScheme{
		{BusinessID: &sff, Name: "PMMSY (Pradhan Mantri Matsya Sampada Yojana)", Department: "Dept. of Fisheries", SchemeType: "subsidy", ApplicationNo: "PMMSY/2025/1182", AppliedOn: &ap1, AmountSanctioned: 720000, Status: "sanctioned",
			Receipts: []models.SchemeReceipt{{ReceivedOn: d(y-1, 10, 18), Amount: 360000, Reference: "DBT-4471"}, {ReceivedOn: d(y, 3, 22), Amount: 180000, Reference: "DBT-9025"}}},
		{BusinessID: &rrm, Name: "Agriculture Infrastructure Fund", Department: "Dept. of Agriculture", SchemeType: "loan", ApplicationNo: "AIF-RM-33907", AppliedOn: &ap1, AmountSanctioned: 2000000, Status: "received",
			Receipts: []models.SchemeReceipt{{ReceivedOn: d(y-1, 9, 30), Amount: 2000000, Reference: "AIF/DISB/01"}}},
		{BusinessID: &rtr, Name: "SMAM (Farm Mechanisation Subsidy)", Department: "Dept. of Agriculture", SchemeType: "subsidy", ApplicationNo: "SMAM-2026-0614", AppliedOn: &ap2, AmountSanctioned: 350000, Status: "sanctioned"},
	}
	if err := db.Create(&schemes).Error; err != nil {
		return err
	}

	e1, e2 := time.Now().AddDate(0, 0, 21), time.Now().AddDate(0, 4, 0)
	docs := []models.Document{
		{BusinessID: &rrm, Title: "Rice Mill Licence (Food Safety)", Category: "License", FileName: "fssai-licence.pdf", StoredName: "sample-missing", MimeType: "application/pdf", ExpiryDate: &e1, Notes: "Sample entry — upload the real file"},
		{BusinessID: &sff, Title: "Fisheries Registration", Category: "License", FileName: "fisheries-registration.pdf", StoredName: "sample-missing", MimeType: "application/pdf", ExpiryDate: &e2, Notes: "Sample entry — upload the real file"},
	}
	return db.Create(&docs).Error
}

func round2(v float64) float64 { return float64(int64(v*100+0.5)) / 100 }
