function FormGroup({type, lable, placeholder, value, onChange}) {
  return (
    <div className='data-wraper'>
        <label htmlFor={lable}>{lable} <span>*</span></label>
        <input 
          value={value}
          onChange={onChange}
          type={type} id={lable} placeholder={placeholder} required />
    </div>
  )
}

export default FormGroup
