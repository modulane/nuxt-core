// A browser checks minlength and maxlength only on a value the visitor typed. A
// component that tidies a value up from script, such as by trimming it, has to
// check the result itself: `tidied` is what it last set.
export const lengthRule = (
  value: string,
  tidied: string | undefined,
  minlength: unknown,
  maxlength: unknown,
): 'tooShort' | 'tooLong' | undefined => {
  if (value === '' || value !== tidied) return undefined
  if (value.length < Number(minlength)) return 'tooShort'
  if (value.length > Number(maxlength)) return 'tooLong'
  return undefined
}
