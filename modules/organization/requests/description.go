package requests

import (
	"strings"
	"unicode"
)

func FormatDescription(value string) *string {
	text := strings.TrimRightFunc(value, func(r rune) bool {
		return unicode.IsSpace(r) || r == '.'
	})
	if text == "" {
		return nil
	}
	chars := []rune(text)
	for i, char := range chars {
		if unicode.IsLetter(char) {
			chars[i] = unicode.ToUpper(char)
			break
		}
	}
	result := string(chars) + "."
	return &result
}
