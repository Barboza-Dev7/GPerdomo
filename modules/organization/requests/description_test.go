package requests

import "testing"

func TestFormatDescription(t *testing.T) {
	for input, want := range map[string]string{"área de GP": "Área de GP.", "ventas... ": "Ventas.", "1. atención al cliente.": "1. Atención al cliente."} {
		if got := FormatDescription(input); got == nil || *got != want {
			t.Errorf("input %q: expected %q", input, want)
		}
	}
	if FormatDescription("... ") != nil {
		t.Error("expected an empty description")
	}
}
