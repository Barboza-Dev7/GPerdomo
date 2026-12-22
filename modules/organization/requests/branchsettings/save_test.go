package branchsettings

import "testing"

func TestValidIDs(t *testing.T) {
	for _, ids := range [][]int64{nil, {0}, {-1}, {1, 2, 1}} {
		if ValidIDs(ids) {
			t.Fatalf("unexpected valid selection: %v", ids)
		}
	}
	if !ValidIDs([]int64{}) || !ValidIDs([]int64{3, 2}) {
		t.Fatal("valid selection rejected")
	}
}
