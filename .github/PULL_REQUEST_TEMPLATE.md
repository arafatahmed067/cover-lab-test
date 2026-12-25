## Summary
<!-- What changed and why -->

## Checklist
- [ ] Pure HTML/CSS/vanilla JS (no new runtime dependencies or build step)
- [ ] `npm test` passes
- [ ] `for f in js/*.js sw.js; do node --check "$f"; done` passes
- [ ] New files added to `sw.js` `APP_FILES` and `VERSION` bumped if shipped assets changed
- [ ] Tested backward compatibility with older `coverlab2` saves
