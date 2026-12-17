package services

import (
	"time"

	"gorm.io/gorm"
)

// Filter narrows report queries. Zero values mean "no filter".
type Filter struct {
	BusinessID uint
	From, To   string // YYYY-MM-DD, inclusive
}

type ReportService struct{ db *gorm.DB }

func NewReportService(db *gorm.DB) *ReportService { return &ReportService{db: db} }

type Totals struct {
	Revenue  float64 `json:"revenue"`
	Expenses float64 `json:"expenses"`
	Profit   float64 `json:"profit"`
	Margin   float64 `json:"margin"` // % of revenue
}

type MonthPoint struct {
	Month    string  `json:"month"` // YYYY-MM
	Revenue  float64 `json:"revenue"`
	Expenses float64 `json:"expenses"`
	Profit   float64 `json:"profit"`
}

type CategoryRow struct {
	Category string  `json:"category"`
	Amount   float64 `json:"amount"`
}

type BusinessRow struct {
	BusinessID uint    `json:"business_id"`
	Name       string  `json:"name"`
	Kind       string  `json:"kind"`
	Revenue    float64 `json:"revenue"`
	Expenses   float64 `json:"expenses"`
	Profit     float64 `json:"profit"`
	Invested   float64 `json:"invested"`
}

type PnL struct {
	Totals     Totals        `json:"totals"`
	Revenue    []CategoryRow `json:"revenue_by_category"`
	Expenses   []CategoryRow `json:"expenses_by_category"`
	Monthly    []MonthPoint  `json:"monthly"`
	Businesses []BusinessRow `json:"businesses"`
}

// invoiceScope returns a query on non-cancelled invoices with the filter applied.
func (s *ReportService) invoiceScope(f Filter) *gorm.DB {
	q := s.db.Table("invoices").Where("status <> 'cancelled'")
	if f.BusinessID > 0 {
		q = q.Where("business_id = ?", f.BusinessID)
	}
	if f.From != "" {
		q = q.Where("issue_date >= ?", f.From)
	}
	if f.To != "" {
		q = q.Where("issue_date <= ?", f.To)
	}
	return q
}

func finish(t *Totals) {
	t.Profit = t.Revenue - t.Expenses
	if t.Revenue > 0 {
		t.Margin = t.Profit / t.Revenue * 100
	}
}

// ProfitAndLoss derives the P&L purely from invoices: sale subtotals are revenue,
// purchase subtotals are expenses (GST is excluded).
func (s *ReportService) ProfitAndLoss(f Filter) (*PnL, error) {
	out := &PnL{Revenue: []CategoryRow{}, Expenses: []CategoryRow{}, Monthly: []MonthPoint{}, Businesses: []BusinessRow{}}

	var cats []struct {
		Type, Category string
		Amount         float64
	}
	if err := s.invoiceScope(f).Select("type, category, COALESCE(SUM(subtotal),0) AS amount").
		Group("type, category").Order("amount DESC").Scan(&cats).Error; err != nil {
		return nil, err
	}
	for _, c := range cats {
		if c.Type == "sale" {
			out.Totals.Revenue += c.Amount
			out.Revenue = append(out.Revenue, CategoryRow{c.Category, c.Amount})
		} else {
			out.Totals.Expenses += c.Amount
			out.Expenses = append(out.Expenses, CategoryRow{c.Category, c.Amount})
		}
	}
	finish(&out.Totals)

	var months []struct {
		Month, Type string
		Amount      float64
	}
	if err := s.invoiceScope(f).
		Select("to_char(issue_date,'YYYY-MM') AS month, type, COALESCE(SUM(subtotal),0) AS amount").
		Group("month, type").Order("month").Scan(&months).Error; err != nil {
		return nil, err
	}
	idx := map[string]int{}
	for _, m := range months {
		i, ok := idx[m.Month]
		if !ok {
			out.Monthly = append(out.Monthly, MonthPoint{Month: m.Month})
			i = len(out.Monthly) - 1
			idx[m.Month] = i
		}
		if m.Type == "sale" {
			out.Monthly[i].Revenue += m.Amount
		} else {
			out.Monthly[i].Expenses += m.Amount
		}
		out.Monthly[i].Profit = out.Monthly[i].Revenue - out.Monthly[i].Expenses
	}

	// per-business (always across all businesses unless one is selected)
	var biz []Business2
	bq := s.db.Table("businesses")
	if f.BusinessID > 0 {
		bq = bq.Where("id = ?", f.BusinessID)
	}
	if err := bq.Order("id").Scan(&biz).Error; err != nil {
		return nil, err
	}
	var perBiz []struct {
		BusinessID uint
		Type       string
		Amount     float64
	}
	if err := s.invoiceScope(f).Select("business_id, type, COALESCE(SUM(subtotal),0) AS amount").
		Group("business_id, type").Scan(&perBiz).Error; err != nil {
		return nil, err
	}
	var inv []struct {
		BusinessID uint
		Amount     float64
	}
	if err := s.db.Table("investments").Select("business_id, COALESCE(SUM(amount),0) AS amount").
		Group("business_id").Scan(&inv).Error; err != nil {
		return nil, err
	}
	for _, b := range biz {
		row := BusinessRow{BusinessID: b.ID, Name: b.Name, Kind: b.Kind}
		for _, p := range perBiz {
			if p.BusinessID == b.ID {
				if p.Type == "sale" {
					row.Revenue += p.Amount
				} else {
					row.Expenses += p.Amount
				}
			}
		}
		for _, v := range inv {
			if v.BusinessID == b.ID {
				row.Invested = v.Amount
			}
		}
		row.Profit = row.Revenue - row.Expenses
		out.Businesses = append(out.Businesses, row)
	}
	return out, nil
}

// Business2 is a minimal scan target for the businesses table.
type Business2 struct {
	ID   uint
	Name string
	Kind string
}

type Dashboard struct {
	PnL
	TotalInvested      float64         `json:"total_invested"`
	LoanOutstanding    float64         `json:"loan_outstanding"`
	LoanPrincipal      float64         `json:"loan_principal"`
	SchemeSanctioned   float64         `json:"scheme_sanctioned"`
	SchemeReceived     float64         `json:"scheme_received"`
	Receivable         float64         `json:"receivable"` // unpaid sale invoices (incl. GST)
	Payable            float64         `json:"payable"`    // unpaid purchase invoices (incl. GST)
	ReturnOnInvestment float64         `json:"roi"`        // profit / invested %
	ExpiringDocs       []ExpiringDoc   `json:"expiring_docs"`
	RecentInvoices     []RecentInvoice `json:"recent_invoices"`
}

type ExpiringDoc struct {
	ID         uint      `json:"id"`
	Title      string    `json:"title"`
	Category   string    `json:"category"`
	ExpiryDate time.Time `json:"expiry_date"`
}

type RecentInvoice struct {
	ID        uint      `json:"id"`
	InvoiceNo string    `json:"invoice_no"`
	Type      string    `json:"type"`
	PartyName string    `json:"party_name"`
	Total     float64   `json:"total"`
	Status    string    `json:"status"`
	IssueDate time.Time `json:"issue_date"`
	Business  string    `json:"business"`
}

func (s *ReportService) Dashboard(f Filter) (*Dashboard, error) {
	pnl, err := s.ProfitAndLoss(f)
	if err != nil {
		return nil, err
	}
	d := &Dashboard{PnL: *pnl, ExpiringDocs: []ExpiringDoc{}, RecentInvoices: []RecentInvoice{}}

	scoped := func(table, dateCol string) *gorm.DB {
		q := s.db.Table(table)
		if f.BusinessID > 0 {
			q = q.Where("business_id = ?", f.BusinessID)
		}
		if dateCol != "" {
			if f.From != "" {
				q = q.Where(dateCol+" >= ?", f.From)
			}
			if f.To != "" {
				q = q.Where(dateCol+" <= ?", f.To)
			}
		}
		return q
	}

	if err := scoped("investments", "invested_on").Select("COALESCE(SUM(amount),0)").Scan(&d.TotalInvested).Error; err != nil {
		return nil, err
	}

	var loan struct{ Principal, Paid float64 }
	if err := scoped("loans", "").Where("status = 'active'").Select("COALESCE(SUM(principal),0) AS principal").Scan(&loan.Principal).Error; err != nil {
		return nil, err
	}
	lp := s.db.Table("loan_payments").Joins("JOIN loans ON loans.id = loan_payments.loan_id").Where("loans.status = 'active'")
	if f.BusinessID > 0 {
		lp = lp.Where("loans.business_id = ?", f.BusinessID)
	}
	if err := lp.Select("COALESCE(SUM(loan_payments.principal_paid),0)").Scan(&loan.Paid).Error; err != nil {
		return nil, err
	}
	d.LoanPrincipal = loan.Principal
	d.LoanOutstanding = loan.Principal - loan.Paid

	if err := scoped("govt_schemes", "").Where("status <> 'rejected'").Select("COALESCE(SUM(amount_sanctioned),0)").Scan(&d.SchemeSanctioned).Error; err != nil {
		return nil, err
	}
	sr := s.db.Table("scheme_receipts").Joins("JOIN govt_schemes ON govt_schemes.id = scheme_receipts.scheme_id")
	if f.BusinessID > 0 {
		sr = sr.Where("govt_schemes.business_id = ?", f.BusinessID)
	}
	if err := sr.Select("COALESCE(SUM(scheme_receipts.amount),0)").Scan(&d.SchemeReceived).Error; err != nil {
		return nil, err
	}

	if err := scoped("invoices", "").Where("status = 'unpaid' AND type = 'sale'").Select("COALESCE(SUM(total),0)").Scan(&d.Receivable).Error; err != nil {
		return nil, err
	}
	if err := scoped("invoices", "").Where("status = 'unpaid' AND type = 'purchase'").Select("COALESCE(SUM(total),0)").Scan(&d.Payable).Error; err != nil {
		return nil, err
	}
	if d.TotalInvested > 0 {
		d.ReturnOnInvestment = d.Totals.Profit / d.TotalInvested * 100
	}

	if err := scoped("documents", "").Where("expiry_date IS NOT NULL AND expiry_date <= ?", time.Now().AddDate(0, 0, 60)).
		Select("id, title, category, expiry_date").Order("expiry_date").Limit(6).Scan(&d.ExpiringDocs).Error; err != nil {
		return nil, err
	}

	rq := s.db.Table("invoices").Joins("JOIN businesses ON businesses.id = invoices.business_id").
		Select("invoices.id, invoice_no, type, party_name, total, status, issue_date, businesses.name AS business").
		Order("issue_date DESC, invoices.id DESC").Limit(6)
	if f.BusinessID > 0 {
		rq = rq.Where("invoices.business_id = ?", f.BusinessID)
	}
	if err := rq.Scan(&d.RecentInvoices).Error; err != nil {
		return nil, err
	}
	return d, nil
}
