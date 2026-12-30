function ButtonMatrix({locale,t}) {
  const zh=locale==='zh';
  const [selected,setSelected]=React.useState(false);
  const groups=[
    {key:'primary',label:zh?'主操作':'Primary',buttons:[
      {label:zh?'关注':'Follow',variant:'accent'},
      {label:zh?'签名并发布':'Sign & publish',variant:'accent'}
    ]},
    {key:'secondary',label:zh?'次操作':'Secondary',buttons:[
      {label:zh?'添加好友':'Add friend',variant:'secondary',className:'btn-soft'},
      {label:zh?'加载更多':'Load more',variant:'secondary'}
    ]},
    {key:'quiet',label:zh?'弱化操作':'Quiet',buttons:[
      {label:zh?'详情':'Details',variant:'quiet'},
      {label:zh?'查找身份':'Find identity',variant:'quiet'}
    ]},
    {key:'icon-text',label:zh?'图标与文字':'Icon + text',buttons:[
      {label:zh?'创建 Artifact':'Create Artifact',variant:'accent',icon:'Add'},
      {label:zh?'导出':'Export',variant:'secondary',icon:'Download'}
    ]},
    {key:'icon-only',label:zh?'纯图标':'Icon only',buttons:[
      {label:zh?'复制':'Copy',variant:'quiet',icon:'Copy',iconOnly:true},
      {label:zh?'返回':'Back',variant:'quiet',icon:'ArrowLeft',iconOnly:true}
    ]}
  ];
  return <main className="button-matrix" data-button-matrix-ready>
    <header className="button-matrix-heading"><p className="eyebrow">{zh?'按钮契约 · 开发页':'Button contract · Dev page'}</p><h1 tabIndex="-1">{zh?'按钮布局契约矩阵':'Button layout contract matrix'}</h1><p>{zh?'同一封装覆盖主操作、次操作、弱化、图标与状态。几何门禁要求文字中心偏差不超过 1px，按钮高度至少 44px。':'One adapter covers primary, secondary, quiet, icon and state variants. Geometry checks require center offset ≤1px and height ≥44px.'}</p></header>
    <section className="button-matrix-groups" aria-label={zh?'按钮矩阵':'Button matrix'}>
      {groups.map(group=><div className="button-matrix-row" key={group.key}><span className="button-matrix-label">{group.label}</span><div className="button-matrix-actions">{group.buttons.map((item,index)=><Button key={item.label} data-button-matrix data-button-variant={group.key} variant={item.variant} className={item.className||''} iconOnly={item.iconOnly} aria-label={item.iconOnly?item.label:undefined} onClick={()=>{}}>{item.iconOnly?<UiIcon name={item.icon}/>:<>{item.icon&&<UiIcon name={item.icon}/>} {item.label}</>}</Button>)}</div></div>)}
      <div className="button-matrix-row"><span className="button-matrix-label">{zh?'状态':'States'}</span><div className="button-matrix-actions">
        <Button data-button-matrix data-button-variant="selected" variant="secondary" aria-pressed={selected} onClick={()=>setSelected(value=>!value)}>{zh?'选中状态':'Selected'}</Button>
        <Button data-button-matrix data-button-variant="disabled" variant="secondary" disabled>{zh?'禁用状态':'Disabled'}</Button>
        <Button data-button-matrix data-button-variant="style-forward" variant="secondary" style={{minHeight:48}}>{zh?'内联样式转发 48px':'Inline style override 48px'}</Button>
        <Button data-button-matrix data-button-variant="unsafe-style-forward" variant="secondary" UNSAFE_style={{minHeight:52}}>{zh?'内部样式转发 52px':'Internal style override 52px'}</Button>
        <Button data-button-matrix data-button-variant="long-label" variant="secondary">{zh?'这是一个用于检查换行与垂直居中按钮文字不会溢出容器的长标签':'A long button label used to verify wrapping and vertical centering without overflow'}</Button>
      </div></div>
    </section>
  </main>;
}
Object.assign(window,{ButtonMatrix});
